"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useState } from "react";
import Link from "next/link";

import { faEye, faEyeSlash } from "@fortawesome/free-regular-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faEnvelope,
  faLock,
  faGlobe,
  faFileLines,
  faCode,
  faBolt,
} from "@fortawesome/free-solid-svg-icons";
import { faGithub } from "@fortawesome/free-brands-svg-icons";

import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import LoadingComponent from "../loading";
import Footer from "@/components/Footer";
import { useCreds } from "@/hooks/useCreds";
import { checkValidGithubId } from "@/lib/checkValidGithubId";

const countries = [
  "Afghanistan",
  "Åland Islands",
  "Albania",
  "Algeria",
  "American Samoa",
  "Andorra",
  "Angola",
  "Anguilla",
  "Antarctica",
  "Antigua and Barbuda",
  "Argentina",
  "Armenia",
  "Aruba",
  "Australia",
  "Austria",
  "Azerbaijan",
  "Bahamas",
  "Bahrain",
  "Barbados",
  "Belarus",
  "Belgium",
  "Belize",
  "Benin",
  "Bermuda",
  "Bhutan",
  "Bolivia (Plurinational State of)",
  "Bosnia and Herzegovina",
  "Botswana",
  "Bouvet Island",
  "Brazil",
  "British Indian Ocean Territory",
  "Brunei Darussalam",
  "Bulgaria",
  "Burkina Faso",
  "Burundi",
  "Cabo Verde",
  "Cambodia",
  "Cameroon",
  "Canada",
  "Caribbean Netherlands",
  "Cayman Islands",
  "Central African Republic",
  "Chad",
  "Chile",
  "China",
  "Christmas Island",
  "Cocos (Keeling) Islands",
  "Colombia",
  "Comoros",
  "Congo",
  "Congo, Democratic Republic of the",
  "Cook Islands",
  "Costa Rica",
  "Croatia",
  "Cuba",
  "Curaçao",
  "Cyprus",
  "Czech Republic",
  "Côte d'Ivoire",
  "Denmark",
  "Djibouti",
  "Dominica",
  "Dominican Republic",
  "Ecuador",
  "Egypt",
  "El Salvador",
  "Equatorial Guinea",
  "Eritrea",
  "Estonia",
  "Eswatini (Swaziland)",
  "Ethiopia",
  "Falkland Islands (Malvinas)",
  "Faroe Islands",
  "Fiji",
  "Finland",
  "France",
  "French Guiana",
  "French Polynesia",
  "French Southern Territories",
  "Gabon",
  "Gambia",
  "Georgia",
  "Germany",
  "Ghana",
  "Gibraltar",
  "Greece",
  "Greenland",
  "Grenada",
  "Guadeloupe",
  "Guam",
  "Guatemala",
  "Guernsey",
  "Guinea",
  "Guinea-Bissau",
  "Guyana",
  "Haiti",
  "Heard Island and Mcdonald Islands",
  "Honduras",
  "Hong Kong",
  "Hungary",
  "Iceland",
  "India",
  "Indonesia",
  "Iraq",
  "Ireland",
  "Isle of Man",
  "Israel",
  "Italy",
  "Jamaica",
  "Japan",
  "Jersey",
  "Jordan",
  "Kazakhstan",
  "Kenya",
  "Kiribati",
  "Korea, North",
  "Korea, South",
  "Kosovo",
  "Kuwait",
  "Kyrgyzstan",
  "Lao People's Democratic Republic",
  "Latvia",
  "Lebanon",
  "Lesotho",
  "Liberia",
  "Libya",
  "Liechtenstein",
  "Lithuania",
  "Luxembourg",
  "Macao",
  "Macedonia North",
  "Madagascar",
  "Malawi",
  "Malaysia",
  "Maldives",
  "Mali",
  "Malta",
  "Marshall Islands",
  "Martinique",
  "Mauritania",
  "Mauritius",
  "Mayotte",
  "Mexico",
  "Micronesia",
  "Moldova",
  "Monaco",
  "Mongolia",
  "Montenegro",
  "Montserrat",
  "Morocco",
  "Mozambique",
  "Myanmar (Burma)",
  "Namibia",
  "Nauru",
  "Nepal",
  "Netherlands",
  "Netherlands Antilles",
  "New Caledonia",
  "New Zealand",
  "Nicaragua",
  "Niger",
  "Nigeria",
  "Niue",
  "Norfolk Island",
  "Northern Mariana Islands",
  "Norway",
  "Oman",
  "Palau",
  "Palestinian Territory",
  "Panama",
  "Papua New Guinea",
  "Paraguay",
  "Peru",
  "Philippines",
  "Pitcairn",
  "Poland",
  "Portugal",
  "Puerto Rico",
  "Qatar",
  "Reunion",
  "Romania",
  "Russian Federation",
  "Rwanda",
  "Saint Barthélemy",
  "Saint Helena",
  "Saint Kitts and Nevis",
  "Saint Lucia",
  "Saint Martin",
  "Saint Pierre and Miquelon",
  "Saint Vincent and the Grenadines",
  "Samoa",
  "San Marino",
  "Sao Tome and Principe",
  "Saudi Arabia",
  "Senegal",
  "Serbia",
  "Seychelles",
  "Sierra Leone",
  "Singapore",
  "Slovakia",
  "Slovenia",
  "Solomon Islands",
  "Somalia",
  "South Africa",
  "South Georgia",
  "South Sudan",
  "Spain",
  "Sri Lanka",
  "Sudan",
  "Suriname",
  "Svalbard and Jan Mayen",
  "Sweden",
  "Switzerland",
  "Taiwan",
  "Tajikistan",
  "Tanzania",
  "Thailand",
  "Timor-Leste",
  "Togo",
  "Tokelau",
  "Tonga",
  "Trinidad and Tobago",
  "Tunisia",
  "Turkey",
  "Turkmenistan",
  "Turks and Caicos Islands",
  "Tuvalu",
  "Uganda",
  "Ukraine",
  "United Arab Emirates",
  "United Kingdom",
  "United States",
  "Uruguay",
  "Uzbekistan",
  "Vanuatu",
  "Vatican City",
  "Venezuela",
  "Vietnam",
  "Western Sahara",
  "Yemen",
  "Zambia",
  "Zimbabwe",
];

const cardStyle = {
  backgroundColor: "#111111",
  border: "1px solid #2A2A2A",
  borderRadius: "8px",
};

const inputStyle = {
  width: "100%",
  backgroundColor: "#1A1A1A",
  border: "1px solid #2A2A2A",
  borderRadius: "6px",
  color: "#FFFFFF",
  padding: "0.65rem 0.95rem",
  fontSize: "0.9rem",
  outline: "none",
  fontFamily: "'Inter', sans-serif",
  transition: "border-color 0.15s ease, box-shadow 0.15s ease",
};

const focusHandlers = {
  onFocus: (e) => {
    e.target.style.borderColor = "#E8001D";
    e.target.style.boxShadow = "0 0 0 2px rgba(232,0,29,0.1)";
  },
  onBlur: (e) => {
    e.target.style.borderColor = "#2A2A2A";
    e.target.style.boxShadow = "none";
  },
};

export default function Signup() {
  const { user, isLoading } = useCreds();
  const router = useRouter();

  useLayoutEffect(() => {
    if (!isLoading && user) {
      router.push("/teams");
    }
  }, [isLoading, user, router]);

  // access password & confirm password value
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  // to get if the password & confirm password are the same
  const [isSame, setIsSame] = useState(true);
  const [isStrong, setIsStrong] = useState(false);

  // to show floating labels if focused on input fields
  const [focusObj, setFocusObj] = useState({
    nameFocus: false,
    passWFocus: false,
    CpassWFocus: false,
    emailFocus: false,
    ghFocus: false,
    descFocus: false,
    skillsFocus: false,
  });
  // to show / hide the password
  const [isShown, setIsShown] = useState(false);
  const [isCPShown, setIsCPShown] = useState(false);

  function matchWPassword(e) {
    if (e.target.value === password) {
      setIsSame(true);
    } else {
      setIsSame(false);
    }
  }

  function matchWCPassword(e) {
    if (e.target.value === confirmPassword) {
      setIsSame(true);
    } else {
      setIsSame(false);
    }
  }

  const passwordRegex =
    /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/;

  function checkPasswordStrength(password = "") {
    if (passwordRegex.test(password)) {
      setIsStrong(true);
    } else {
      setIsStrong(false);
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    let tId = toast.loading("Signing you up....");
    if (!isStrong) {
      toast.update(tId, {
        render: "Weak Password!",
        type: "error",
        isLoading: false,
        autoClose: 2000,
      });

      return;
    }
    if (!isSame) {
      toast.update(tId, {
        render: "Password & Confirm Password should be same",
        type: "error",
        isLoading: false,
        autoClose: 2000,
      });

      return;
    }

    try {
      const data = new FormData(e.currentTarget);
      const name = data.get("name");
      const country = data.get("country");
      const bio = data.get("bio");
      const githubID = data.get("githubID");
      const skills = data.get("skills");
      const email = data.get("email");
      const password = data.get("password");

      const skillsArr = skills
        .split(",")
        .map((skill) => skill.trim())
        .filter((skill) => skill !== "");

      if (!(await checkValidGithubId(githubID))) {
        toast.update(tId, {
          render: "Invalid Github ID!",
          type: "error",
          isLoading: false,
          autoClose: 2000,
        });
        return;
      }

      if (skills.includes(",") && skillsArr.length >= 5) {
        const response = await fetch("/api/signup", {
          method: "POST",
          headers: {
            "content-type": "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            githubID,
            bio,
            skills: skillsArr,
            country,
            password,
          }),
        });

        if (response.status === 201) {
          toast.update(tId, {
            render: "Signed up Successfully!",
            type: "success",
            isLoading: false,
            autoClose: 2000,
            closeButton: true,
          });
          router.push("/login");
        } else {
          const errText = await response.text();
          throw new Error(errText || "Something went wrong! try another email");
        }
      } else {
        toast.update(tId, {
          render:
            "Skills should be ',' separated and Atleast 5 skills should be added!",
          type: "error",
          isLoading: false,
          autoClose: 2000,
          closeButton: true,
        });
      }
    } catch (error) {
      toast.update(tId, {
        render: error.message,
        type: "error",
        isLoading: false,
        autoClose: 2000,
        closeButton: true,
      });
    }
  };

  if (isLoading) return <LoadingComponent />;

  return (
    <>
      <div
        className="min-h-screen flex flex-col items-center justify-center px-4 py-16 relative"
        style={{ backgroundColor: "#0A0A0A" }}
      >
        {/* BG grid */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, #E8001D 1px, transparent 0)",
            backgroundSize: "40px 40px",
          }}
        />

        <div className="relative z-10 w-full max-w-lg">
          {/* Logo */}
          <div className="text-center mb-8">
            <Link href="/" className="inline-flex flex-col items-center group select-none">
              <span
                className="text-3xl font-bold tracking-tight text-white group-hover:text-[#E8001D] transition-colors duration-200 leading-none"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                Huddle<span className="text-[#E8001D]">.</span>
              </span>
              <span
                className="text-[10px] tracking-widest uppercase font-semibold text-[#888888] mt-1"
                style={{ fontFamily: "'Inter', sans-serif", letterSpacing: "0.15em" }}
              >
                by <span className="text-[#E8001D]">MicroLand</span>
              </span>
            </Link>
            <h1
              className="text-2xl font-bold text-white mt-4 mb-1"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Join The Community
            </h1>
            <p className="text-sm" style={{ color: "#A0A0A0" }}>
              Create your account and find your perfect hackathon team
            </p>
          </div>

          {/* Card */}
          <div className="p-8 flex flex-col gap-5" style={cardStyle}>
            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-4"
              id="signup"
            >
              {/* Row: Name + Country */}
              <div className="flex flex-col sm:flex-row gap-4">
                {/* Name */}
                <div className="flex flex-col gap-1.5 flex-1">
                  <label
                    className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5"
                    style={{ color: "#A0A0A0", fontFamily: "'Inter', sans-serif" }}
                  >
                    <FontAwesomeIcon
                      icon={faUser}
                      className="text-[10px]"
                      style={{ color: "#E8001D" }}
                    />
                    Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    aria-describedby="name"
                    style={inputStyle}
                    placeholder="Your full name"
                    onFocus={(e) => {
                      e.target.style.borderColor = "#E8001D";
                      e.target.style.boxShadow =
                        "0 0 0 2px rgba(232,0,29,0.1)";
                      setFocusObj((prev) => ({ ...prev, nameFocus: true }));
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#2A2A2A";
                      e.target.style.boxShadow = "none";
                      if (e.target.value === "")
                        setFocusObj((prev) => ({ ...prev, nameFocus: false }));
                      else
                        setFocusObj((prev) => ({ ...prev, nameFocus: true }));
                    }}
                    suppressHydrationWarning
                    required
                  />
                </div>

                {/* Country */}
                <div className="flex flex-col gap-1.5 flex-1">
                  <label
                    className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5"
                    style={{ color: "#A0A0A0", fontFamily: "'Inter', sans-serif" }}
                  >
                    <FontAwesomeIcon
                      icon={faGlobe}
                      className="text-[10px]"
                      style={{ color: "#E8001D" }}
                    />
                    Country
                  </label>
                  <select
                    autoComplete="country"
                    id="country"
                    name="country"
                    defaultValue={"India"}
                    onChange={(e) => e.preventDefault()}
                    title="country"
                    suppressHydrationWarning
                    required
                    style={{
                      ...inputStyle,
                      cursor: "pointer",
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = "#E8001D";
                      e.target.style.boxShadow =
                        "0 0 0 2px rgba(232,0,29,0.1)";
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#2A2A2A";
                      e.target.style.boxShadow = "none";
                    }}
                  >
                    {countries.map((country) => (
                      <option
                        key={country}
                        value={country}
                        style={{ backgroundColor: "#1A1A1A", color: "#FFFFFF" }}
                      >
                        {country}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row: Email + GitHub ID */}
              <div className="flex flex-col sm:flex-row gap-4">
                {/* Email */}
                <div className="flex flex-col gap-1.5 flex-1">
                  <label
                    className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5"
                    style={{ color: "#A0A0A0", fontFamily: "'Inter', sans-serif" }}
                  >
                    <FontAwesomeIcon
                      icon={faEnvelope}
                      className="text-[10px]"
                      style={{ color: "#E8001D" }}
                    />
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    aria-describedby="emailSignup"
                    style={inputStyle}
                    placeholder="you@example.com"
                    onFocus={(e) => {
                      e.target.style.borderColor = "#E8001D";
                      e.target.style.boxShadow =
                        "0 0 0 2px rgba(232,0,29,0.1)";
                      setFocusObj((prev) => ({ ...prev, emailFocus: true }));
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#2A2A2A";
                      e.target.style.boxShadow = "none";
                      if (e.target.value === "")
                        setFocusObj((prev) => ({
                          ...prev,
                          emailFocus: false,
                        }));
                      else
                        setFocusObj((prev) => ({ ...prev, emailFocus: true }));
                    }}
                    suppressHydrationWarning
                    required
                  />
                </div>

                {/* GitHub ID */}
                <div className="flex flex-col gap-1.5 flex-1">
                  <label
                    className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5"
                    style={{ color: "#A0A0A0", fontFamily: "'Inter', sans-serif" }}
                  >
                    <FontAwesomeIcon
                      icon={faGithub}
                      className="text-[10px]"
                      style={{ color: "#E8001D" }}
                    />
                    GitHub ID
                  </label>
                  <input
                    type="text"
                    id="githubID"
                    name="githubID"
                    aria-describedby="githubID"
                    style={inputStyle}
                    placeholder="your-github-username"
                    onFocus={(e) => {
                      e.target.style.borderColor = "#E8001D";
                      e.target.style.boxShadow =
                        "0 0 0 2px rgba(232,0,29,0.1)";
                      setFocusObj((prev) => ({ ...prev, ghFocus: true }));
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#2A2A2A";
                      e.target.style.boxShadow = "none";
                      if (e.target.value === "")
                        setFocusObj((prev) => ({ ...prev, ghFocus: false }));
                      else
                        setFocusObj((prev) => ({ ...prev, ghFocus: true }));
                    }}
                    suppressHydrationWarning
                    required
                  />
                </div>
              </div>

              {/* Row: Bio + Skills */}
              <div className="flex flex-col sm:flex-row gap-4">
                {/* Bio */}
                <div className="flex flex-col gap-1.5 flex-1">
                  <label
                    className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5"
                    style={{ color: "#A0A0A0", fontFamily: "'Inter', sans-serif" }}
                  >
                    <FontAwesomeIcon
                      icon={faFileLines}
                      className="text-[10px]"
                      style={{ color: "#E8001D" }}
                    />
                    Bio
                  </label>
                  <textarea
                    id="bio"
                    name="bio"
                    aria-describedby="bio"
                    maxLength={100}
                    suppressHydrationWarning
                    required
                    placeholder="Tell us about yourself (max 100 chars)"
                    rows={3}
                    style={inputStyle}
                    onFocus={(e) => {
                      e.target.style.borderColor = "#E8001D";
                      e.target.style.boxShadow =
                        "0 0 0 2px rgba(232,0,29,0.1)";
                      setFocusObj((prev) => ({ ...prev, descFocus: true }));
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#2A2A2A";
                      e.target.style.boxShadow = "none";
                      if (e.target.value === "")
                        setFocusObj((prev) => ({ ...prev, descFocus: false }));
                      else
                        setFocusObj((prev) => ({ ...prev, descFocus: true }));
                    }}
                  />
                </div>

                {/* Skills */}
                <div className="flex flex-col gap-1.5 flex-1">
                  <label
                    className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5"
                    style={{ color: "#A0A0A0", fontFamily: "'Inter', sans-serif" }}
                  >
                    <FontAwesomeIcon
                      icon={faCode}
                      className="text-[10px]"
                      style={{ color: "#E8001D" }}
                    />
                    Skills
                  </label>
                  <textarea
                    id="skills"
                    name="skills"
                    aria-describedby="skills"
                    title="Atleast 5 Skills should be added!"
                    suppressHydrationWarning
                    required
                    placeholder="React.js, Node.js, Docker, MongoDB, ... (min 5, comma-separated)"
                    rows={3}
                    style={inputStyle}
                    onFocus={(e) => {
                      e.target.style.borderColor = "#E8001D";
                      e.target.style.boxShadow =
                        "0 0 0 2px rgba(232,0,29,0.1)";
                      setFocusObj((prev) => ({ ...prev, skillsFocus: true }));
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = "#2A2A2A";
                      e.target.style.boxShadow = "none";
                      if (e.target.value === "")
                        setFocusObj((prev) => ({
                          ...prev,
                          skillsFocus: false,
                        }));
                      else
                        setFocusObj((prev) => ({
                          ...prev,
                          skillsFocus: true,
                        }));
                    }}
                  />
                </div>
              </div>

              {/* Password match / strength hints */}
              <div className="flex flex-col gap-1">
                <span
                  className="text-xs"
                  style={{ color: isSame ? "#5A5A5A" : "#fa6d6d" }}
                >
                  *password &amp; confirm password should be same*
                </span>
                {password !== "" && (
                  <span
                    className="text-xs"
                    style={{ color: isStrong ? "#22c55e" : "#fa6d6d" }}
                  >
                    {isStrong
                      ? "*Password Strength : Strong*"
                      : "*Password Strength : Weak*"}
                  </span>
                )}
              </div>

              {/* Row: Password + Confirm Password */}
              <div className="flex flex-col sm:flex-row gap-4">
                {/* Password */}
                <div className="flex flex-col gap-1.5 flex-1">
                  <label
                    className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5"
                    style={{ color: "#A0A0A0", fontFamily: "'Inter', sans-serif" }}
                  >
                    <FontAwesomeIcon
                      icon={faLock}
                      className="text-[10px]"
                      style={{ color: "#E8001D" }}
                    />
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={isShown ? "text" : "password"}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        matchWCPassword(e);
                        checkPasswordStrength(e.target.value);
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "#E8001D";
                        e.target.style.boxShadow =
                          "0 0 0 2px rgba(232,0,29,0.1)";
                        setFocusObj((prev) => ({ ...prev, passWFocus: true }));
                        matchWCPassword(e);
                        checkPasswordStrength(e.target.value);
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "#2A2A2A";
                        e.target.style.boxShadow = "none";
                        if (e.target.value === "")
                          setFocusObj((prev) => ({
                            ...prev,
                            passWFocus: false,
                          }));
                        else
                          setFocusObj((prev) => ({
                            ...prev,
                            passWFocus: true,
                          }));
                        matchWCPassword(e);
                        checkPasswordStrength(e.target.value);
                      }}
                      name="password"
                      id="password"
                      minLength={8}
                      style={{ ...inputStyle, paddingRight: "2.8rem" }}
                      placeholder="Min. 8 characters"
                      suppressHydrationWarning
                      required
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setIsShown(!isShown);
                        document.getElementById("password").focus();
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                      style={{ color: "#5A5A5A" }}
                      onMouseOver={(e) =>
                        (e.currentTarget.style.color = "#A0A0A0")
                      }
                      onMouseOut={(e) =>
                        (e.currentTarget.style.color = "#5A5A5A")
                      }
                    >
                      <FontAwesomeIcon
                        icon={isShown ? faEyeSlash : faEye}
                        className="text-sm"
                      />
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div className="flex flex-col gap-1.5 flex-1">
                  <label
                    className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5"
                    style={{ color: "#A0A0A0", fontFamily: "'Inter', sans-serif" }}
                  >
                    <FontAwesomeIcon
                      icon={faLock}
                      className="text-[10px]"
                      style={{ color: "#E8001D" }}
                    />
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type={isCPShown ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        matchWPassword(e);
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "#E8001D";
                        e.target.style.boxShadow =
                          "0 0 0 2px rgba(232,0,29,0.1)";
                        setFocusObj((prev) => ({
                          ...prev,
                          CpassWFocus: true,
                        }));
                        matchWPassword(e);
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "#2A2A2A";
                        e.target.style.boxShadow = "none";
                        if (e.target.value === "")
                          setFocusObj((prev) => ({
                            ...prev,
                            CpassWFocus: false,
                          }));
                        else
                          setFocusObj((prev) => ({
                            ...prev,
                            CpassWFocus: true,
                          }));
                        matchWPassword(e);
                      }}
                      name="confirmPassword"
                      id="confirmPassword"
                      minLength={8}
                      style={{ ...inputStyle, paddingRight: "2.8rem" }}
                      placeholder="Repeat your password"
                      suppressHydrationWarning
                      required
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setIsCPShown(!isCPShown);
                        document.getElementById("confirmPassword").focus();
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                      style={{ color: "#5A5A5A" }}
                      onMouseOver={(e) =>
                        (e.currentTarget.style.color = "#A0A0A0")
                      }
                      onMouseOut={(e) =>
                        (e.currentTarget.style.color = "#5A5A5A")
                      }
                    >
                      <FontAwesomeIcon
                        icon={isCPShown ? faEyeSlash : faEye}
                        className="text-sm"
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                id="signup-btn"
                suppressHydrationWarning
                className="w-full py-3 rounded-md font-semibold text-white text-sm transition-all mt-1"
                style={{
                  background: "linear-gradient(135deg, #E8001D, #FF4444)",
                  fontFamily: "'Inter', sans-serif",
                  boxShadow: "0 4px 16px rgba(232,0,29,0.3)",
                  cursor: "pointer",
                }}
              >
                Create Account
              </button>
            </form>

            {/* Login link */}
            <p className="text-sm text-center" style={{ color: "#5A5A5A" }}>
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium transition-colors"
                style={{ color: "#E8001D" }}
                onMouseOver={(e) => (e.currentTarget.style.color = "#FF4444")}
                onMouseOut={(e) => (e.currentTarget.style.color = "#E8001D")}
              >
                Sign In
              </Link>
            </p>
          </div>

          {/* Features hint */}
          <div className="mt-6 flex flex-wrap gap-4 justify-center">
            {["AI-powered matching", "Free forever", "Real-time chat"].map(
              (f) => (
                <span
                  key={f}
                  className="flex items-center gap-1.5 text-xs"
                  style={{ color: "#5A5A5A" }}
                >
                  <FontAwesomeIcon
                    icon={faBolt}
                    className="text-[9px]"
                    style={{ color: "#E8001D" }}
                  />
                  {f}
                </span>
              )
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
