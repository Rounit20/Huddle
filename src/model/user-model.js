import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userModel = mongoose.Schema(
  {
    name: { type: String, required: true, maxlength: 60 },
    email: { type: String, required: true, unique: true },
    country: { type: String, required: true },
    githubID: { type: String, required: true },
    bio: { type: String, required: true, maxlength: 100 },
    skills: { type: Array, items: { type: String, required: true }, minlength: 5 },
    teams: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "Team",
      required: true,
    },
    password: { type: String, required: true, minlength: 8 },
    isAdmin: { type: Boolean, default: false },
  },
  { timestamps: true }
);

userModel.methods.matchPassword = async function (enteredPW) {
  return await bcrypt.compare(enteredPW, this.password);
};


userModel.pre("save", async function (next) {
  if (!this.isModified("password")) {
    if (typeof next === "function") return next();
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  if (typeof next === "function") next();
});

const User = mongoose.models.User ?? mongoose.model("User", userModel);

export default User;
