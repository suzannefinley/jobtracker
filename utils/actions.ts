'use server';

import db from '../drizzle/db';
import { auth } from '@clerk/nextjs/server';
import {
  JobType,
  CreateAndEditJobType,
  createAndEditJobSchema
} from './types';
import { redirect } from 'next/navigation';
import { job } from '../drizzle/schema';
import {
  eq,
  and,
  or,
  like,
  count,
  gte,
  desc,
  sql
} from 'drizzle-orm';
import dayjs from 'dayjs';

async function authenticateAndRedirect(): Promise<string> {
  const { userId } = await auth();

  if (!userId) {
    redirect('/');
  }
  return userId;
}

export async function createJobAction(
  values: CreateAndEditJobType
): Promise<JobType | null> {
  // await new Promise((resolve) => setTimeout(resolve, 3000));
  const userId = await authenticateAndRedirect();
  try {
    createAndEditJobSchema.parse(values);
    const [newJob] = await db
      .insert(job)
      .values({
        ...values,
        clerkId: userId
      })
      .returning();
    return newJob;
  } catch (error) {
    console.error(error);
    return null;
  }
}

type GetAllJobsActionTypes = {
  search?: string;
  jobStatus?: string;
  page?: number;
  limit?: number;
};

export async function getAllJobsAction({
  search,
  jobStatus,
  page = 1,
  limit = 10
}: GetAllJobsActionTypes): Promise<{
  jobs: JobType[];
  count: number;
  page: number;
  totalPages: number;
}> {
  const userId = await authenticateAndRedirect();
  // await new Promise((resolve) => setTimeout(resolve, 5000));

  try {
    const conditions = [eq(job.clerkId, userId)];

    if (search) {
      conditions.push(
        or(
          like(job.position, `%${search}%`),
          like(job.company, `%${search}%`)
        )!
      );
    }
    if (jobStatus && jobStatus !== 'all') {
      conditions.push(eq(job.status, jobStatus));
    }

    const skip = (page - 1) * limit;

    const jobs: JobType[] = await db
      .select()
      .from(job)
      .where(and(...conditions))
      .limit(limit)
      .offset(skip)
      .orderBy(desc(job.createdAt));

    const [{ value: jobCount }] = await db
      .select({ value: count() })
      .from(job)
      .where(and(...conditions));

    const totalPages = Math.ceil(jobCount / limit);
    return { jobs, count: jobCount, page, totalPages };
  } catch (error) {
    console.error(error);
    return { jobs: [], count: 0, page: 1, totalPages: 0 };
  }
}

export async function deleteJobAction(
  id: string
): Promise<JobType | null> {
  const userId = await authenticateAndRedirect();

  try {
    const [deletedJob] = await db
      .delete(job)
      .where(and(eq(job.id, id), eq(job.clerkId, userId)))
      .returning();
    return deletedJob || null;
  } catch (error) {
    return null;
  }
}

export async function getSingleJobAction(
  id: string
): Promise<JobType | null> {
  let foundJob: JobType | null = null;
  const userId = await authenticateAndRedirect();

  try {
    const [result] = await db
      .select()
      .from(job)
      .where(and(eq(job.id, id), eq(job.clerkId, userId)))
      .limit(1);
    foundJob = result || null;
  } catch (error) {
    foundJob = null;
  }
  if (!foundJob) {
    redirect('/jobs');
  }
  return foundJob;
}

export async function updateJobAction(
  id: string,
  values: CreateAndEditJobType
): Promise<JobType | null> {
  const userId = await authenticateAndRedirect();

  try {
    const [updatedJob] = await db
      .update(job)
      .set(values)
      .where(and(eq(job.id, id), eq(job.clerkId, userId)))
      .returning();
    return updatedJob || null;
  } catch (error) {
    return null;
  }
}
export async function getStatsAction(): Promise<{
  pending: number;
  interview: number;
  declined: number;
}> {
  const userId = await authenticateAndRedirect();
  // just to show Skeleton
  // await new Promise((resolve) => setTimeout(resolve, 5000));
  try {
    const stats = await db
      .select({
        status: job.status,
        count: count()
      })
      .from(job)
      .where(eq(job.clerkId, userId))
      .groupBy(job.status);

    const statsObject = stats.reduce(
      (acc, curr) => {
        acc[curr.status] = curr.count;
        return acc;
      },
      {} as Record<string, number>
    );

    const defaultStats = {
      pending: 0,
      declined: 0,
      interview: 0,
      ...statsObject
    };
    return defaultStats;
  } catch (error) {
    redirect('/jobs');
  }
}

export async function getChartsDataAction(): Promise<
  Array<{ date: string; count: number }>
> {
  const userId = await authenticateAndRedirect();
  const sixMonthsAgo = dayjs().subtract(6, 'month').toDate();
  try {
    const jobs = await db
      .select()
      .from(job)
      .where(
        and(eq(job.clerkId, userId), gte(job.createdAt, sixMonthsAgo))
      )
      .orderBy(job.createdAt);

    let applicationsPerMonth = jobs.reduce(
      (acc, jobItem) => {
        const date = dayjs(jobItem.createdAt).format('MMM YY');

        const existingEntry = acc.find(entry => entry.date === date);

        if (existingEntry) {
          existingEntry.count += 1;
        } else {
          acc.push({ date, count: 1 });
        }

        return acc;
      },
      [] as Array<{ date: string; count: number }>
    );

    return applicationsPerMonth;
  } catch (error) {
    redirect('/jobs');
  }
}
