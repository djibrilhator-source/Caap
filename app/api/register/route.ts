import {NextResponse} from "next/server";
import bcrypt from "bcryptjs";
import {sql,ensureSchema} from "@/lib/db";
import {createSession} from "@/lib/auth";

export async function POST(req:Request) {
  try {
    const body = await req.json();
    const username = String(body?.username || "").trim().toLowerCase();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    if (!/^[a-z0-9_]{3,30}$/.test(username)) {
      return NextResponse.json({error:"Nom invalide : utilise 3 à 30 lettres, chiffres ou _."},{status:400});
    }
    if (!/^\\S+@\\S+\\.\\S+$/.test(email)) {
      return NextResponse.json({error:"Adresse e-mail invalide."},{status:400});
    }
    if (password.length < 8) {
      return NextResponse.json({error:"Mot de passe trop court : 8 caractères minimum."},{status:400});
    }

    await ensureSchema();
    const hash = await bcrypt.hash(password, 12);
    const rows = await sql`INSERT INTO caap_users(username,email,password_hash)
      VALUES(${username},${email},${hash})
      RETURNING id,username,email`;
    await createSession(Number(rows[0].id));
    return NextResponse.json({user:rows[0]},{status:201});
  } catch (err) {
    console.error("CAAP registration error:", err);
    const code = typeof err === "object" && err !== null && "code" in err ? String(err.code) : "";
    const message = String(err).toLowerCase();
    if (code === "23505" || message.includes("unique constraint")) {
      return NextResponse.json({error:"Ce nom d'utilisateur ou cette adresse e-mail est déjà utilisé."},{status:409});
    }
    return NextResponse.json({error:"Inscription indisponible pour le moment. La base de données doit être vérifiée."},{status:503});
  }
}