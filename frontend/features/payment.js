import api from "@/lib/api";
import { fakeDelay, getMockUser, saveMockUser } from "./mock/db";

export async function createOrder(planId) {
  if (process.env.NEXT_PUBLIC_USE_MOCK === "true") {
    await fakeDelay(1500, 1500);
    const amounts = { starter: 49900, pro: 99900, business: 199900 };
    return { orderId: `mock-order-${Date.now()}`, amount: amounts[planId] || 49900 };
  }
  const { data } = await api.post("/api/payment/create-order", { planId });
  return data;
}

export async function verifyPayment(planId, credits) {
  if (process.env.NEXT_PUBLIC_USE_MOCK === "true") {
    await fakeDelay(1500, 1500);
    const user = getMockUser();
    user.credits += credits;
    saveMockUser(user);
    return { credits };
  }
  const { data } = await api.post("/api/payment/verify", { planId });
  return data;
}
