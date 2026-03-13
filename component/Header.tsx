"use client";
import { socket } from "@/lib/socket";
import { useGetProfileQuery } from "@/redux/features/AuthAPI";
import { loadToken, logout } from "@/redux/services/authSlice";
import imageExporter from "@/utils/imageConfig";
import {
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  Link,
  Button,
  Dropdown,
  DropdownTrigger,
  Avatar,
  DropdownMenu,
  DropdownItem,
} from "@heroui/react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";

export default function Header() {
  const pathName = usePathname();
  const dispatch = useDispatch();
  const router = useRouter();
  const isActive = (path: string) => pathName === path;

  const { isAuthenticated } = useSelector((state: any) => state.auth);

  const handleLogout = () => {
    socket.disconnect();
    dispatch(logout());
    router.push("/");
  };

  const { data: profile } = useGetProfileQuery(undefined);

  const profileData = profile?.data;

  return (
    <>
      <Navbar className="border-b border-white">
        <NavbarBrand>
          <Link href="/" className="flex items-center gap-2">
            <Image
              src={imageExporter?.logo}
              width={40}
              height={40}
              alt="logo"
            />
            <p className="font-bold text-white">ChatHub</p>
          </Link>
        </NavbarBrand>
        <NavbarContent className="hidden sm:flex gap-4" justify="center">
          <NavbarItem>
            <Link color={isActive("/") ? "primary" : "foreground"} href="/">
              Home
            </Link>
          </NavbarItem>
          <NavbarItem>
            <Link
              color={isActive("/about") ? "primary" : "foreground"}
              href="/about"
            >
              About
            </Link>
          </NavbarItem>
          {isAuthenticated && (
            <NavbarItem>
              <Link
                color={isActive("/chat") ? "primary" : "foreground"}
                href="/chat"
              >
                Chat
              </Link>
            </NavbarItem>
          )}
        </NavbarContent>
        {!isAuthenticated ? (
          <NavbarContent justify="end">
            <NavbarItem className="hidden lg:flex">
              <Link
                color={isActive("/login") ? "primary" : "foreground"}
                href="/login"
              >
                Login
              </Link>
            </NavbarItem>
            <NavbarItem>
              <Link
                color={isActive("/signup") ? "primary" : "foreground"}
                href="/signup"
              >
                Sign Up
              </Link>
            </NavbarItem>
          </NavbarContent>
        ) : (
          <NavbarContent as="div" justify="end">
            <Dropdown placement="bottom-end">
              <DropdownTrigger>
                <Avatar
                  isBordered
                  as="button"
                  className="transition-transform"
                  color="secondary"
                  name="Jason Hughes"
                  size="sm"
                  src={profileData?.profile_picture}
                />
              </DropdownTrigger>
              <DropdownMenu aria-label="Profile Actions" variant="flat">
                <DropdownItem key="profile" className="text-black h-14 gap-2">
                  <p className="font-semibold text-black">Signed in as</p>
                  <p className="font-semibold text-black">{profileData?.user_name}</p>
                </DropdownItem>

                <DropdownItem
                  key="logout"
                  className="text-danger"
                  onClick={handleLogout}
                >
                  Log Out
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </NavbarContent>
        )}
      </Navbar>
    </>
  );
}
