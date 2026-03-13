import Image from "next/image";
import React from "react";

export default function FeatureCard({
  image,
  title,
  description,
}: {
  image: any;
  title: string;
  description: string;
}) {
  return (
    <>
      <div className="bg-[#242424] p-6 rounded-xl border border-transparent hover:border-white transition-all duration-300">
        <Image
          src={image}
          alt="featured"
          width={40}
          height={40}
          className="mb-4"
        />

        <p className="text-start text-xl font-semibold text-white mb-2">{title}</p>

        <p className="text-start text-gray-400 leading-relaxed">{description}</p>
      </div>
    </>
  );
}
