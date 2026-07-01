import Image from 'next/image';
import Logo from '../assets/logo.jpg';
import LandingImg from '../assets/main.jpg';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
export default function Home() {
  return (
    <main>
      <header className="flex flex-row max-w-6xl mx-auto px-4 sm:px-8 py-6 ">
        <Image src={Logo} alt="logo" width={150} height={200} />
        <h1 className="text-3xl font-bold text-primary flex items-center ml-8">
          Let&apos;s Get To Work
        </h1>
      </header>
      <section className="max-w-6xl mx-auto px-4 sm:px-8 h-screen -mt-20 grid lg:grid-cols-[1fr,400px] items-center">
        <div>
          <h1 className="capitalize text-4xl md:text-7xl font-bold">
            Your <span className="text-primary">job</span> tracking
          </h1>
          <h3 className="leading-loose text-2xl font-bold max-w-md mt-4 ">
            Job tracking made easy.
          </h3>
          <Button asChild className="mt-4">
            <Link href="/add-job">Get Started</Link>
          </Button>
        </div>
        <Image
          src={LandingImg}
          alt="landing"
          className="hidden lg:block "
        />
      </section>
    </main>
  );
}
