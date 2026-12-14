import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

import { isDisposableEmail, isSafeImageUrl } from "./email-validation";

const globalForMongo = globalThis as unknown as {
  __salonBookMongoClient?: MongoClient;
};

const client =
  globalForMongo.__salonBookMongoClient ??
  new MongoClient(process.env.DB_URI as string, {
    maxPoolSize: 10,
  });

if (process.env.NODE_ENV !== "production") {
  globalForMongo.__salonBookMongoClient = client;
}

const db = client.db("salon-book");

const authBaseUrl = (
  process.env.BETTER_AUTH_URL || "http://localhost:3000"
).replace(/\/$/, "");

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  user: {
    additionalFields: {
      role: {
        type: ["admin", "user"],
        input: false,
        defaultValue: "user",
      },
      isBlocked: {
        type: "boolean",
        input: false,
        defaultValue: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (user.email && isDisposableEmail(user.email)) {
            throw new APIError("BAD_REQUEST", {
              message:
                "Temporary or disposable email addresses are not allowed. Please use a permanent email.",
            });
          }

          if (user.image && !isSafeImageUrl(user.image)) {
            throw new APIError("BAD_REQUEST", {
              message: "Profile image URL must be a valid HTTPS link.",
            });
          }

          return {
            data: {
              ...user,
              // Enforce safe defaults on public signup regardless of payload
              role: "user",
              isBlocked: false,
            },
          };
        },
      },
    },
  },
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      prompt: "select_account",
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: authBaseUrl,
        audience: authBaseUrl,
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: (user as { role?: string }).role ?? "user",
        }),
      },
    }),
  ],
});
