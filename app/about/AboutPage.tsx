"use client";
import FeatureCard from "@/component/cards/FeatureCard";
import imageExporter from "@/utils/imageConfig";
import Link from "next/link";
import { Button } from "@heroui/react";
import { useSelector } from "react-redux";

export default function AboutPage() {
  const { isAuthenticated } = useSelector((state: any) => state.auth);

  const coreValues = [
    {
      title: "Secure & Private",
      description:
        "Your conversations are encrypted and private. Only you and your contacts can see your messages.",
      image: imageExporter?.logo,
    },
    {
      title: "Secure & Private",
      description:
        "Your conversations are encrypted and private. Only you and your contacts can see your messages.",
      image: imageExporter?.logo,
    },
    {
      title: "Secure & Private",
      description:
        "Your conversations are encrypted and private. Only you and your contacts can see your messages.",
      image: imageExporter?.logo,
    },
    {
      title: "Secure & Private",
      description:
        "Your conversations are encrypted and private. Only you and your contacts can see your messages.",
      image: imageExporter?.logo,
    },
  ];
  return (
    <>
      <div className="py-14 text-center px-6">
        {/* hero section */}
        <div className="max-w-4xl mx-auto">
          <p className="text-2xl sm:text-3xl lg:text-5xl font-bold text-white leading-tight">
            Connecting People, Building Communities
          </p>

          <p className="mt-6 text-gray-400 text-lg sm:text-xl leading-relaxed">
            ChatHub is a modern messaging platform designed to bring people
            together through seamless, secure, and intuitive communication. We
            believe everyone deserves a platform where conversations flow
            naturally.
          </p>
        </div>

        {/* our mission section */}
        <div className="mt-20 max-w-4xl mx-auto">
          <div className="bg-[#242424] p-7 rounded-xl border border-transparent hover:border-white transition-all duration-300">
            <p className="text-2xl sm:text-4xl font-semibold text-white mb-2">
              Our Mission
            </p>
            <p className="mt-2.5 text-gray-400 leading-relaxed">
              To create a messaging platform that empowers individuals and teams
              to communicate effectively, securely, and joyfully. We're
              committed to breaking down barriers to connection while protecting
              privacy and fostering meaningful interactions.
            </p>
            <p className="mt-3.5 text-gray-400 leading-relaxed">
              Since our founding in 2020, we've been driven by a simple belief:
              great communication should be effortless, enjoyable, and
              accessible to everyone. Our platform serves millions of users who
              rely on ChatHub every day to stay connected.
            </p>
          </div>
        </div>

        {/* our core values */}
        <div className="mt-20 max-w-4xl mx-auto">
          <p className="text-2xl sm:text-4xl font-semibold text-white mb-2">
            Our Core Values
          </p>

          <div className="grid grid-cols-1  sm:grid-cols-2 gap-8">
            {coreValues.map((item, index) => (
              <FeatureCard
                title={item?.title}
                description={item?.description}
                image={item?.image}
              />
            ))}
          </div>
        </div>

        {/* ready to start chatting */}
        <div className="max-w-7xl mx-auto mt-10 lg:px-12 py-16">
          <p className="text-center text-4xl font-bold text-white leading-tight">
            Ready to start chatting?
          </p>
          <p className=" mt-2.5 text-center text-gray-400 leading-relaxed">
            Join millions of users who are already using ChatHub to stay
            connected with their friends and family.
          </p>
          <div className="flex justify-center mt-10 gap-4">
            {!isAuthenticated ? (
              <>
                <Link href="/signup">
                  <Button color="primary" size="lg">
                    Get Started
                  </Button>
                </Link>

                <Link href="/login">
                  <Button variant="bordered" size="lg">
                    Sign In
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/chat">
                  <Button color="primary" size="lg">
                    Go to Chat
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
