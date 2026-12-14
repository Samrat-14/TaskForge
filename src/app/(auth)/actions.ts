"use server";

import { auth } from "@/lib/auth";
import { logInSchema, signUpSchema } from "@/lib/validations/auth";
import { APIError } from "better-auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import z from "zod";

export type SignUpState = {
  values?: { name: string; email: string };
  errors?: { name?: string[]; email?: string[]; password?: string[] };
  message?: string;
};

export async function signUp(
  _previousState: SignUpState,
  formData: FormData,
): Promise<SignUpState> {
  const values = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
  const shownValues = { name: values.name, email: values.email };

  const result = signUpSchema.safeParse(values);
  if (!result.success) {
    return {
      values: shownValues,
      errors: z.flattenError(result.error).fieldErrors,
    };
  }

  try {
    await auth.api.signUpEmail({
      body: result.data,
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError) {
      return { values: shownValues, message: error.message };
    }
    throw error;
  }

  redirect("/");
}

export type LogInState = {
  email?: string;
  errors?: { email?: string[]; password?: string[] };
  message?: string;
};

export async function logIn(_previousState: LogInState, formData: FormData): Promise<LogInState> {
  const values = {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };

  const result = logInSchema.safeParse(values);
  if (!result.success) {
    return {
      email: values.email,
      errors: z.flattenError(result.error).fieldErrors,
    };
  }

  try {
    await auth.api.signInEmail({
      body: result.data,
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError) {
      return { email: values.email, message: error.message };
    }
    throw error;
  }

  redirect("/");
}
