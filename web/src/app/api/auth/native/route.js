import sql from "@/app/api/utils/sql";
import { hash, verify } from "argon2";

function makeSessionToken() {
  return crypto.randomUUID().replace(/-/g, "") + Date.now();
}

export async function POST(request) {
  try {
    const { action, email, password, name } = await request.json();

    if (!email || !password) {
      return Response.json(
        { error: "Email and password are required" },
        { status: 400 },
      );
    }

    const emailLower = email.toLowerCase().trim();
    let user;

    if (action === "signup") {
      // Check if already exists
      const existing =
        await sql`SELECT id FROM auth_users WHERE email = ${emailLower}`;
      if (existing.length > 0) {
        return Response.json(
          {
            error: "An account with this email already exists. Please sign in.",
          },
          { status: 409 },
        );
      }

      // Create user
      const displayName =
        name?.trim() || emailLower.split("@")[0].replace(/[._-]/g, " ");
      const newUsers = await sql`
        INSERT INTO auth_users (name, email, "emailVerified", image)
        VALUES (${displayName}, ${emailLower}, NULL, NULL)
        RETURNING id, name, email
      `;
      user = newUsers[0];

      // Hash password and link account
      const hashedPwd = await hash(password);
      await sql`
        INSERT INTO auth_accounts ("userId", provider, type, "providerAccountId", password)
        VALUES (${user.id}, 'credentials', 'credentials', ${String(user.id)}, ${hashedPwd})
      `;
    } else if (action === "signin") {
      const users =
        await sql`SELECT id, name, email FROM auth_users WHERE email = ${emailLower}`;
      if (users.length === 0) {
        return Response.json(
          { error: "No account found with this email." },
          { status: 401 },
        );
      }
      user = users[0];

      const accounts = await sql`
        SELECT password FROM auth_accounts
        WHERE "userId" = ${user.id} AND provider = 'credentials'
      `;
      if (accounts.length === 0 || !accounts[0].password) {
        return Response.json(
          {
            error:
              "This account uses Google sign-in. Please use Google to sign in.",
          },
          { status: 401 },
        );
      }
      const valid = await verify(accounts[0].password, password);
      if (!valid) {
        return Response.json(
          { error: "Incorrect password. Please try again." },
          { status: 401 },
        );
      }
    } else {
      return Response.json({ error: "Invalid action" }, { status: 400 });
    }

    // Create a 30-day session
    const sessionToken = makeSessionToken();
    const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await sql`
      INSERT INTO auth_sessions ("userId", expires, "sessionToken")
      VALUES (${user.id}, ${expires.toISOString()}, ${sessionToken})
    `;

    return Response.json({
      sessionToken,
      user: { id: String(user.id), email: user.email, name: user.name },
    });
  } catch (err) {
    console.error("[native auth]", err);
    return Response.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
