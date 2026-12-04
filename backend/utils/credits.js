import User from "../models/user.model.js";

export async function consumeCredits(userId, amount) {
  const user = await User.findOneAndUpdate(
    { _id: userId, credits: { $gte: amount } },
    { $inc: { credits: -amount } },
    { new: true, runValidators: true }
  );

  if (!user) {
    const error = new Error("Not enough credits");
    error.status = 402;
    throw error;
  }

  return user;
}

export async function refundCredits(userId, amount) {
  return User.findByIdAndUpdate(
    userId,
    { $inc: { credits: amount } },
    { new: true }
  );
}
