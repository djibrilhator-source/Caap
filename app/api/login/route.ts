import {NextResponse} from "next/server";
import bcrypt from "bcryptjs";
import {sql,ensureSchema} from "@/lib/db";
import {createSession} from "@/lib/auth";

export async function POST(req:Request) {
  try {
    await ensureSchema();
    const body = await req.json();
    const identifier = String(body?.identifier || body?.email || "").trim();
    const normalizedPhone = identifier.replace(/[\s().-]/g, "");
    const rows = await sql\`SELECT id,username,email,phone,password_hash FROM caap_users
      WHERE lower(coalesce(email,'')) = \${identifier.toLowerCase()} OR phone = \${normalizedPhone}
      LIMIT 1\`;
    if (!rows.length || !await bcrypt.compare(String(body?.password || ""),String(rows[0].password_hash))) {
      return NextResponse.json({error:"Adresse Gmail/numéro ou mot de passe incorrect."},{status:401});
    }
    await createSession(Number(rows[0].id));
    return NextResponse.json({user:{id:rows[0].id,username:rows[0].username,email:rows[0].email,phone:rows[0].phone}});
  } catch (err) {
    console.error("CAAP login error:",err);
    return NextResponse.json({error:"Connexion impossible : vérifie la base de données."},{status:503});
  }
}