"use client";
import React from "react";
import { Button } from "@heroui/react";
import imageExporter from "@/utils/imageConfig";
import FeatureCard from "@/component/cards/FeatureCard";
import WhyChooseCard from "@/component/cards/WhyChooseCard";
import Link from "next/link";
import { useSelector } from "react-redux";

export default function HomePage() {
  const { isAuthenticated } = useSelector((state: any) => state.auth);

  const featured = [
    {
      title: "Direct Messages",
      description:
        "Have private conversations with your contacts. Share messages instantly with real-time delivery and read receipts.",
      image: imageExporter?.logo,
    },
    {
      title: "Group Chats",
      description:
        "Create group conversations with your friends or teams and collaborate in real time with seamless messaging.",
      image: imageExporter?.logo,
    },
    {
      title: "Media Sharing",
      description:
        "Share images, videos, and files instantly with your contacts while keeping conversations organized.",
      image: imageExporter?.logo,
    },
  ];

  const whyChoose = [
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
      {/* hero section */}
      <div className="py-14 text-center px-6">
        <div className="max-w-4xl mx-auto">
          <p className="text-2xl sm:text-3xl lg:text-5xl font-bold text-white leading-tight">
            Connect instantly with your people
          </p>

          <p className="mt-6 text-gray-400 text-lg sm:text-xl leading-relaxed">
            Experience seamless one-to-one and group conversations with
            real-time messaging, typing indicators, and unread notifications.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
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

      {/* featured section */}
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Card */}
          {featured.map((item, index) => (
            <FeatureCard
              title={item?.title}
              description={item?.description}
              image={item?.image}
            />
          ))}
        </div>
      </div>

      {/* why choose chathub section */}
      <div className="border-t border-white">
        <div className=" max-w-7xl mx-auto px-6 lg:px-12 py-16">
          <p className="text-center text-4xl font-bold text-white leading-tight">
            Why Choose ChatHub?
          </p>

          <div className="grid grid-cols-1 justify-center sm:grid-cols-2 sm:justify-start mt-10">
            {whyChoose.map((item, index) => (
              <WhyChooseCard
                title={item?.title}
                description={item?.description}
                image={item?.image}
              />
            ))}
          </div>
        </div>
      </div>

      {/* ready to start chatting */}
      <div className="border-t border-white max-w-7xl mx-auto px-6 lg:px-12 py-16">
        <p className="text-center text-4xl font-bold text-white leading-tight">
          Ready to start chatting?
        </p>
        <p className=" mt-2.5 text-center text-gray-400 leading-relaxed">
          Join millions of users who are already using ChatHub to stay connected
          with their friends and family.
        </p>
        <div className="flex justify-center mt-10">
          {!isAuthenticated ? (
            <Link href="/signup">
              <Button color="primary" size="lg">
                Create Account Now
              </Button>
            </Link>
          ) : (
            <Link href="/chat">
              <Button color="primary" size="lg">
                Go to Chat
              </Button>
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
