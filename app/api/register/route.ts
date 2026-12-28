import {NextResponse} from "next/server";
import bcrypt from "bcryptjs";
import {sql,ensureSchema} from "@/lib/db";
import {createSession} from "@/lib/auth";

export async function POST(req:Request) {
  try {
    const body = await req.json();
    const username = String(body?.username || "").trim().toLowerCase();
    const contact = String(body?.contact || body?.email || "").trim();
    const password = String(body?.password || "");
    const isEmail = /^\\S+@\\S+\\.\\S+$/.test(contact);
    const phone = contact.replace(/[\\s().-]/g, "");
    const validPhone = /^(?:\\+[1-9]\\d{7,14}|0\\d{9})$/.test(phone);

    if (!/^[a-z0-9_]{3,30}$/.test(username)) {
      return NextResponse.json({error:"Nom invalide : utilise 3 à 30 lettres, chiffres ou _."},{status:400});
    }
    if (!isEmail && !validPhone) {
      return NextResponse.json({error:"Entre une adresse Gmail valide ou un numéro mobile valide."},{status:400});
    }
    if (password.length < 8) {
      return NextResponse.json({error:"Mot de passe trop court : 8 caractères minimum."},{status:400});
    }

    await ensureSchema();
    const hash = await bcrypt.hash(password, 12);
    const emailValue = isEmail ? contact.toLowerCase() : null;
    const phoneValue = isEmail ? null : phone;
    const rows = await sql`INSERT INTO caap_users(username,email,phone,password_hash)
      VALUES(${username},${emailValue},${phoneValue},${hash})
      RETURNING id,username,email,phone`;
    await createSession(Number(rows[0].id));
    return NextResponse.json({user:rows[0]},{status:201});
  } catch (err) {
    console.error("CAAP registration error:", err);
    const code = typeof err === "object" && err !== null && "code" in err ? String(err.code) : "";
    const message = String(err).toLowerCase();
    if (code === "23505" || message.includes("unique constraint")) {
      return NextResponse.json({error:"Ce nom d'utilisateur, cette adresse ou ce numéro est déjà utilisé."},{status:409});
    }
    return NextResponse.json({error:"Inscription indisponible pour le moment. La base de données doit être vérifiée."},{status:503});
  }
}