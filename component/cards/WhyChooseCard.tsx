import Image from "next/image";
import React from "react";

export default function WhyChooseCard({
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
      <div className="my-2.5">
        <div className="grid grid-cols-12  ">
          <div className="col-span-1">
            <Image
              src={image}
              alt="featured"
              width={30}
              height={30}
              className="mb-4"
            />
          </div>
          <div className="col-span-9">
            <p className="text-xl font-semibold text-white mb-2">{title}</p>
            <p className="text-gray-400 leading-relaxed">{description}</p>
          </div>
        </div>
      </div>
    </>
  );
}
