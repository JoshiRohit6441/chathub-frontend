import imageExporter from "@/utils/imageConfig";
import Image from "next/image";
import Link from "next/link";
import React from "react";

export default function Footer() {
  return (
    <>
      <div className="border-t border-white px-[18%] py-[40px]">
        <div className="flex justify-between align-middle">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <Image
                src={imageExporter?.logo}
                width={40}
                height={40}
                alt="logo"
              />
              <p className="font-bold text-white">ChatHub</p>
            </Link>
          </div>

          <div>
            <p>© 2024 ChatHub. All rights reserved.</p>
          </div>
        </div>
      </div>
    </>
  );
}
