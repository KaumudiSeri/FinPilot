"use server";  // Explicitly mark as server-only

import { currentUser } from "@clerk/nextjs/server";
import { db } from "./prisma";  // Ensure this path is correct after Prisma generation

export const checkUser = async () => {
  try {
    const user = await currentUser();  // This should now work with the fixed middleware

    if (!user) {
      return null;  // User not authenticated
    }

    const loggedInUser = await db.user.findUnique({
      where: {
        clerkUserId: user.id,
      },
    });

    if (loggedInUser) {
      return loggedInUser;  // Return existing user
    }

    const name = `${user.firstName} ${user.lastName}`;  // Safely access user properties

    const newUser = await db.user.create({
      data: {
        clerkUserId: user.id,
        name,
        imageUrl: user.imageUrl,
        email: user.emailAddresses[0]?.emailAddress,  // Added optional chaining for safety
      },
    });

    return newUser;
  } catch (error) {
    console.error("Error in checkUser:", error.message);  // Log errors for debugging
    return null;  // Graceful failure
  }
};
