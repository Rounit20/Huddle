"use client";
import { checkValidGithubId } from "@/lib/checkValidGithubId";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const countries = [
  "Afghanistan", "Åland Islands", "Albania", "Algeria", "American Samoa", "Andorra", "Angola", "Anguilla",
  "Antarctica", "Antigua and Barbuda", "Argentina", "Armenia", "Aruba", "Australia", "Austria", "Azerbaijan",
  "Bahamas", "Bahrain", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bermuda", "Bhutan",
  "Bolivia (Plurinational State of)", "Bosnia and Herzegovina", "Botswana", "Bouvet Island", "Brazil",
  "British Indian Ocean Territory", "Brunei Darussalam", "Bulgaria", "Burkina Faso", "Burundi", "Cabo Verde",
  "Cambodia", "Cameroon", "Canada", "Caribbean Netherlands", "Cayman Islands", "Central African Republic", "Chad",
  "Chile", "China", "Christmas Island", "Cocos (Keeling) Islands", "Colombia", "Comoros", "Congo",
  "Congo, Democratic Republic of the", "Cook Islands", "Costa Rica", "Croatia", "Cuba", "Curaçao", "Cyprus",
  "Czech Republic", "Côte d'Ivoire", "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador", "Egypt",
  "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini (Swaziland)", "Ethiopia",
  "Falkland Islands (Malvinas)", "Faroe Islands", "Fiji", "Finland", "France", "French Guiana", "French Polynesia",
  "French Southern Territories", "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Gibraltar", "Greece",
  "Greenland", "Grenada", "Guadeloupe", "Guam", "Guatemala", "Guernsey", "Guinea", "Guinea-Bissau", "Guyana",
  "Haiti", "Heard Island and Mcdonald Islands", "Honduras", "Hong Kong", "Hungary", "Iceland", "India", "Indonesia",
  "Iraq", "Ireland", "Isle of Man", "Israel", "Italy", "Jamaica", "Japan", "Jersey", "Jordan", "Kazakhstan",
  "Kenya", "Kiribati", "Korea, North", "Korea, South", "Kosovo", "Kuwait", "Kyrgyzstan",
  "Lao People's Democratic Republic", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein",
  "Lithuania", "Luxembourg", "Macao", "Macedonia North", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali",
  "Malta", "Marshall Islands", "Martinique", "Mauritania", "Mauritius", "Mayotte", "Mexico", "Micronesia",
  "Moldova", "Monaco", "Mongolia", "Montenegro", "Montserrat", "Morocco", "Mozambique", "Myanmar (Burma)",
  "Namibia", "Nauru", "Nepal", "Netherlands", "Netherlands Antilles", "New Caledonia", "New Zealand", "Nicaragua",
  "Niger", "Nigeria", "Niue", "Norfolk Island", "Northern Mariana Islands", "Norway", "Oman", "Pakistan", "Palau",
  "Palestinian Territory", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Pitcairn", "Poland",
  "Portugal", "Puerto Rico", "Qatar", "Reunion", "Romania", "Russian Federation", "Rwanda", "Saint Barthélemy",
  "Saint Helena", "Saint Kitts and Nevis", "Saint Lucia", "Saint Martin", "Saint Pierre and Miquelon",
  "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal",
  "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia",
  "South Africa", "South Georgia", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname",
  "Svalbard and Jan Mayen", "Sweden", "Switzerland", "Taiwan", "Tajikistan", "Tanzania", "Thailand",
  "Timor-Leste", "Togo", "Tokelau", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan",
  "Turks and Caicos Islands", "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom",
  "United States", "Uruguay", "Uzbekistan", "Vanuatu", "Vatican City", "Venezuela", "Vietnam", "Western Sahara",
  "Yemen", "Zambia", "Zimbabwe",
];

const inputStyle = {
  width: "100%",
  backgroundColor: "#1A1A1A",
  border: "1px solid #2A2A2A",
  borderRadius: "6px",
  color: "#FFFFFF",
  padding: "0.6rem 0.9rem",
  fontSize: "0.875rem",
  outline: "none",
  fontFamily: "'Inter', sans-serif",
  transition: "border-color 0.15s ease",
};

export default function EditProfile({
  UserId,
  UserName,
  UserEmail,
  UserCountry,
  UserGithubID,
  UserBio,
  UserSkills,
}) {
  const router = useRouter();
  const { data: session, update } = useSession();

  const handleSubmit = async (e) => {
    e.preventDefault();
    let tId = toast.loading("Saving changes...");

    try {
      const data = new FormData(e.currentTarget);
      const name = data.get("name");
      const country = data.get("country");
      const bio = data.get("bio");
      const githubID = data.get("githubID");
      const skills = data.get("skills");
      const email = data.get("email");

      const skillsArr = [...skills.split(",")].map((s) => s.trim()).filter(Boolean);
      const totalSkills = skillsArr.length;

      const userObj = {
        id: UserId,
        name,
        email,
        githubID,
        bio,
        skills: skillsArr,
        country,
      };

      if (!name || !email || !githubID || !bio || !country) {
        toast.update(tId, {
          render: "User details can't be empty!",
          type: "error",
          isLoading: false,
          autoClose: 1500,
          closeButton: true,
        });
        return;
      }

      if (
        name === UserName &&
        email === UserEmail &&
        githubID === UserGithubID &&
        bio === UserBio &&
        country === UserCountry &&
        skills.toString() === UserSkills.toString()
      ) {
        toast.update(tId, {
          render: "No changes made to save!",
          type: "info",
          isLoading: false,
          autoClose: 1500,
          closeButton: true,
        });
        return;
      }

      if (!skills.includes(",") || totalSkills < 5) {
        toast.update(tId, {
          render: !skills.includes(",")
            ? "Please separate skills with commas!"
            : "At least 5 skills are required!",
          type: "error",
          isLoading: false,
          autoClose: 2000,
          closeButton: true,
        });
        return;
      }

      if (!(await checkValidGithubId(githubID))) {
        toast.update(tId, {
          render: "Invalid GitHub ID!",
          type: "error",
          isLoading: false,
          autoClose: 2000,
          closeButton: true,
        });
        return;
      }

      const response = await fetch("/api/profile", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(userObj),
      });

      if (response.status === 200) {
        toast.update(tId, {
          render: "Changes saved successfully!",
          type: "success",
          isLoading: false,
          autoClose: 2000,
          closeButton: true,
        });

        const { user: updatedUser } = await response.json();
        await update({
          ...session,
          user: {
            ...session.user,
            ...updatedUser,
          },
        });
        setTimeout(() => {
          router.refresh();
        }, 1500);
      } else {
        throw new Error("Something went wrong!");
      }
    } catch (error) {
      toast.update(tId, {
        render: error.message || "Failed to update profile",
        type: "error",
        isLoading: false,
        autoClose: 2000,
        closeButton: true,
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" id="edit-profile-form">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#A0A0A0" }}>
            Name
          </label>
          <input
            type="text"
            defaultValue={UserName}
            id="name"
            name="name"
            style={inputStyle}
            onFocus={(e) => (e.target.style.borderColor = "#E8001D")}
            onBlur={(e) => (e.target.style.borderColor = "#2A2A2A")}
            required
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#A0A0A0" }}>
            Country
          </label>
          <select
            id="country"
            name="country"
            defaultValue={UserCountry}
            style={inputStyle}
            onFocus={(e) => (e.target.style.borderColor = "#E8001D")}
            onBlur={(e) => (e.target.style.borderColor = "#2A2A2A")}
            required
          >
            {countries.map((country) => (
              <option key={country} value={country} style={{ backgroundColor: "#1A1A1A" }}>
                {country}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#A0A0A0" }}>
            Email
          </label>
          <input
            type="email"
            defaultValue={UserEmail}
            id="email"
            name="email"
            style={inputStyle}
            onFocus={(e) => (e.target.style.borderColor = "#E8001D")}
            onBlur={(e) => (e.target.style.borderColor = "#2A2A2A")}
            required
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#A0A0A0" }}>
            GitHub ID
          </label>
          <input
            type="text"
            defaultValue={UserGithubID}
            id="githubID"
            name="githubID"
            style={inputStyle}
            onFocus={(e) => (e.target.style.borderColor = "#E8001D")}
            onBlur={(e) => (e.target.style.borderColor = "#2A2A2A")}
            required
          />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#A0A0A0" }}>
          Bio (max 100 characters)
        </label>
        <textarea
          defaultValue={UserBio}
          id="bio"
          name="bio"
          style={{ ...inputStyle, height: "4.5rem", resize: "none" }}
          maxLength={100}
          onFocus={(e) => (e.target.style.borderColor = "#E8001D")}
          onBlur={(e) => (e.target.style.borderColor = "#2A2A2A")}
          required
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#A0A0A0" }}>
          Skills (comma-separated, at least 5)
        </label>
        <textarea
          defaultValue={UserSkills}
          id="skills"
          name="skills"
          style={{ ...inputStyle, height: "4.5rem", resize: "none" }}
          onFocus={(e) => (e.target.style.borderColor = "#E8001D")}
          onBlur={(e) => (e.target.style.borderColor = "#2A2A2A")}
          required
        />
        <span className="text-xs" style={{ color: "#5A5A5A" }}>
          e.g. React.js, Node.js, Docker, MongoDB, TypeScript
        </span>
      </div>

      <button
        type="submit"
        className="w-full py-3 rounded-md font-semibold text-white text-sm transition-all duration-200 mt-2"
        style={{
          background: "linear-gradient(135deg, #E8001D, #FF4444)",
          boxShadow: "0 4px 16px rgba(232,0,29,0.3)",
          fontFamily: "'Inter', sans-serif",
        }}
      >
        Save Changes
      </button>
    </form>
  );
}
