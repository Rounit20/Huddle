"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  faBell,
  faMessage,
  faCircleUser,
} from "@fortawesome/free-regular-svg-icons";
import {
  faBars,
  faCircleUser as hoverUser,
  faMessage as msgIcon,
  faPlus,
  faPeopleGroup,
  faUserPlus,
  faXmark,
  faBell as bellIcon,
  faRightFromBracket,
  faBolt,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useRouter } from "next/navigation";
import { useCreds } from "@/hooks/useCreds";
import { socket } from "@/lib/socket";
import useChat from "@/hooks/useChat";
import { signOut } from "next-auth/react";
import ThemeToggle from "@/components/ThemeToggle";

const UserNav = ({ menuItems, opened, setOpened }) => {
  return (
    <>
      {opened && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px] min-[1024px]:hidden"
          onClick={() => setOpened(false)}
          aria-hidden="true"
        />
      )}
      <ul className={`navbar-ul z-50 ${!opened ? "max-[1023.9px]:hidden" : "visible"}`}>
        {menuItems.map((item, index) => (
          <Link
            key={index}
            href={item.href}
            onClick={() => setOpened(false)}
            className="text-[var(--text-secondary)] text-[0.9rem] hover:text-[#E8001D] flex gap-3 items-center px-3 py-2.5 rounded-md hover:bg-[var(--bg-elevated)] transition-colors duration-150"
          >
            <FontAwesomeIcon
              icon={item.icon}
              className="text-lg hover:text-[#E8001D] max-[1023.9px]:visible min-[1024px]:hidden"
            />
            {item.label}
          </Link>
        ))}
      </ul>
    </>
  );
};

export default function Navbar() {
  const { user, isLoading } = useCreds();
  const router = useRouter();
  const { teamId } = useChat();
  const [opened, setOpened] = useState(false);
  const [hoverIndex, setHoverIndex] = useState(null);
  const [over, setOver] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [scrolled, setScrolled] = useState(false);

  const handleLogOut = async () => {
    signOut();
    setTimeout(() => { router.refresh(); }, 1800);
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (user) {
      socket.emit("get_alerts", { userId: user.id });
      socket.on("get_alerts", ({ data }) => { setAlerts([...data]); });
      socket.emit("get_notifs", ({ userId: user.id }));
      socket.on("get_notifs", ({ data }) => { setNotifications([...data]); });
    }
  }, [user, teamId]);

  const menuItems = [
    { href: "/createTeam", icon: faPlus, label: "Build a Team" },
    { href: "/teamMates", icon: faUserPlus, label: "Find Teammates" },
    { href: "/teams", icon: faPeopleGroup, label: "Browse Teams" },
  ];

  const userMenuItems = [
    { href: "/profile", icon: faCircleUser, hoverIcon: hoverUser, name: "Profile" },
    { href: "/profile/myTeams", icon: faMessage, hoverIcon: msgIcon, name: "TeamChats" },
    { href: "/profile/joinRequests", icon: faBell, hoverIcon: bellIcon, name: "Notifications" },
  ];

  return (
    <>
      <nav
        className={`navbar relative w-screen flex gap-2 flex-wrap justify-between items-center transition-all duration-300 ${
          scrolled ? "shadow-lg shadow-black/20" : ""
        }`}
        style={{ backgroundColor: "var(--bg-primary)", borderBottom: "2px solid #E8001D" }}
      >
        {/* Brand */}
        <Link href="/" className="flex flex-col group select-none">
          <span
            className="text-2xl font-bold tracking-tight text-[var(--text-primary)] group-hover:text-[#E8001D] transition-colors duration-200 leading-none"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            Huddle<span className="text-[#E8001D]">.</span>
          </span>
          <span
            className="text-[10px] tracking-widest uppercase font-semibold text-[var(--text-muted)] group-hover:text-[#E8001D] transition-colors duration-200 mt-1"
            style={{ fontFamily: "'Inter', sans-serif", letterSpacing: "0.15em" }}
          >
            by <span className="text-[#E8001D]">MicroLand</span>
          </span>
        </Link>

        {/* Right side */}
        {!user ? (
          <div className="flex items-center gap-3">
            {/* Theme Toggle Button to the left of Sign In */}
            <ThemeToggle />
            <Link
              href="/login"
              className="text-[var(--text-secondary)] hover:text-[#E8001D] text-sm font-medium transition-colors px-3 py-2"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="text-sm font-semibold px-5 py-2 rounded-md transition-all duration-200 text-white"
              style={{ background: "linear-gradient(135deg, #E8001D, #FF4444)" }}
              onMouseOver={e => (e.currentTarget.style.background = "linear-gradient(135deg, #B5001A, #E8001D)")}
              onMouseOut={e => (e.currentTarget.style.background = "linear-gradient(135deg, #E8001D, #FF4444)")}
            >
              Get Started
            </Link>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <UserNav menuItems={menuItems} opened={opened} setOpened={setOpened} />

            {/* User icon buttons */}
            <div className="flex items-center gap-2">
              <ThemeToggle />

              {/* Logout */}
              <button
                onClick={handleLogOut}
                className="relative text-[var(--text-secondary)] hover:text-[#E8001D] p-2 rounded transition-colors"
                onMouseOver={() => setOver(true)}
                onMouseOut={() => setOver(false)}
                title="Logout"
              >
                <FontAwesomeIcon icon={faRightFromBracket} className="text-xl" />
                <span className={`absolute -bottom-7 right-0 bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-primary)] px-2 py-0.5 text-xs rounded whitespace-nowrap ${over ? "visible" : "hidden"}`}>
                  Logout
                </span>
              </button>

              {userMenuItems.map((m, i) => (
                <Link
                  key={i}
                  href={m.href}
                  className={`relative text-[var(--text-secondary)] hover:text-[#E8001D] p-2 rounded transition-colors ${m.name === "Notifications" ? "w-10" : ""}`}
                  onMouseOver={() => setHoverIndex(i)}
                  onMouseOut={() => setHoverIndex(null)}
                  title={m.name}
                >
                  <FontAwesomeIcon
                    icon={hoverIndex === i ? m.hoverIcon : m.icon}
                    className="text-xl"
                  />
                  {m.name === "Notifications" && alerts.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-[#E8001D] text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                      {alerts.length > 9 ? "9+" : alerts.length}
                    </span>
                  )}
                  {m.name === "TeamChats" && notifications.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-[#1E6FFF] text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                      {notifications.length > 9 ? "9+" : notifications.length}
                    </span>
                  )}
                </Link>
              ))}
            </div>

            {/* Hamburger (mobile) */}
            <button
              className="relative z-[60] text-[var(--text-secondary)] text-xl border border-[var(--border-color)] p-1.5 rounded cursor-pointer max-[1023.9px]:flex min-[1024px]:hidden hover:border-[#E8001D] hover:text-[#E8001D] transition-colors"
              onClick={() => setOpened(!opened)}
              aria-label={opened ? "Close menu" : "Open menu"}
            >
              <FontAwesomeIcon icon={opened ? faXmark : faBars} />
            </button>
          </div>
        )}
      </nav>
    </>
  );
}
