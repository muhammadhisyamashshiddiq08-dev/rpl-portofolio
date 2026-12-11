"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { defaultPortfolio } from "@/lib/default-data";
import type { Certificate, Portfolio, Project } from "@/types/portfolio";
import { Save, LogOut, Plus, Trash2, Upload, ExternalLink, Image as ImageIcon } from "lucide-react";

const inputClass = "w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--fg)]";
const emptyProject = (): Project => ({ id: crypto.randomUUID(), title: "Proyek baru", description: "Deskripsi proyek", category: "Web", tech: [], image: "", demo: "", github: "", isDemo: false });
const emptyCertificate = (): Certificate => ({ id: crypto.randomUUID(), title: "Sertifikat baru", issuer: "Penyelenggara", date: "", description: "", image: "", category: "Pelatihan", verify: "" });

export default function AdminPanel() {
 const [session, setSession] = useState(false); const [checked, setChecked] = useState(false);
 const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
 const [data, setData] = useState<Portfolio>(defaultPortfolio); const [msg, setMsg] = useState("");
 const [busy, setBusy] = useState(false); const [tab, setTab] = useState("profile"); const [configured, setConfigured] = useState(true);
 const supabase = () => createClient();

 useEffect(() => {
  let alive = true;
  let unsubscribe: (() => void) | undefined;

  async function verifyAdmin(client: ReturnType<typeof createClient>) {
   const { data: auth } = await client.auth.getUser();
   if (!auth.user) return;
   const { data: admin, error } = await client.from("portfolio_admins").select("user_id").eq("user_id", auth.user.id).maybeSingle();
   if (error || !admin) {
    await client.auth.signOut();
    if (alive) setMsg("Akun ini belum terdaftar sebagai admin.");
    return;
   }
   const { data: row, error: readError } = await client.from("portfolio_content").select("content").eq("id", 1).maybeSingle();
   if (alive) {
    setSession(true);
    if (!readError && row?.content) setData({ ...defaultPortfolio, ...row.content });
   }
  }

  async function init() {
   try {
    const client = supabase();
    const { data: listener } = client.auth.onAuthStateChange((_event, auth) => {
     if (alive && !auth) setSession(false);
    });
    unsubscribe = () => listener.subscription.unsubscribe();
    const { data: auth } = await client.auth.getSession();
    if (auth.session) await verifyAdmin(client);
   } catch {
    if (alive) setConfigured(false);
   } finally {
    if (alive) setChecked(true);
   }
  }
  void init();
  return () => { alive = false; unsubscribe?.(); };
 }, []);
 async function login(e: React.FormEvent) {
  e.preventDefault(); setMsg("");
  try { const { error } = await supabase().auth.signInWithPassword({ email, password }); if (error) throw error;
   const { data: auth } = await supabase().auth.getUser();
   if (!auth.user) throw new Error("Tidak dapat memverifikasi akun.");
   const { data: admin, error: adminError } = await supabase().from("portfolio_admins").select("user_id").eq("user_id", auth.user.id).maybeSingle();
   if (adminError || !admin) { await supabase().auth.signOut(); throw new Error("Akun berhasil login, tetapi belum diberi hak admin. Tambahkan UUID ke portfolio_admins."); }
   const { data: row } = await supabase().from("portfolio_content").select("content").eq("id", 1).maybeSingle();
   if (row?.content) setData({ ...defaultPortfolio, ...row.content }); setSession(true); setMsg("Login admin berhasil.");
  } catch (e) { setMsg(e instanceof Error ? e.message : "Login gagal."); }
 }
 async function save() {
  setBusy(true); setMsg("");
  try { const { data: auth } = await supabase().auth.getUser(); if (!auth.user) throw new Error("Sesi login berakhir.");
   const { data: admin } = await supabase().from("portfolio_admins").select("user_id").eq("user_id", auth.user.id).maybeSingle();
   if (!admin) throw new Error("Akses admin tidak ditemukan.");
   const { error } = await supabase().from("portfolio_content").upsert({ id: 1, content: data, updated_at: new Date().toISOString() });
   if (error) throw error; localStorage.setItem("portfolio-data", JSON.stringify(data)); setMsg("Berhasil disimpan permanen ke Supabase.");
  } catch (e) { setMsg(e instanceof Error ? e.message : "Gagal menyimpan data."); }
  finally { setBusy(false); }
 }
 async function upload(file: File, apply: (url: string) => void, kind: "image" | "pdf" = "image") {
  const allowed = kind === "pdf" ? ["application/pdf"] : ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) { setMsg(kind === "pdf" ? "File harus PDF." : "Format gambar harus JPG, PNG, atau WebP."); return; }
  if (file.size > 10 * 1024 * 1024) { setMsg("Ukuran file maksimal 10 MB."); return; }
  setBusy(true); setMsg("");
  try { const ext = file.name.split(".").pop()?.toLowerCase() || (kind === "pdf" ? "pdf" : "jpg");
   const path = `${kind}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
   const { error } = await supabase().storage.from("portfolio-assets").upload(path, file, { contentType: file.type, upsert: false });
   if (error) throw error; const { data: pub } = supabase().storage.from("portfolio-assets").getPublicUrl(path); apply(pub.publicUrl); setMsg("Upload berhasil. Klik Simpan Perubahan agar URL tersimpan.");
  } catch (e) { setMsg(e instanceof Error ? e.message : "Upload gagal."); }
  finally { setBusy(false); }
 }
 async function removeAsset(url: string) {
  const marker = "/storage/v1/object/public/portfolio-assets/"; const index = url.indexOf(marker);
  if (index < 0) return;
  const path = url.slice(index + marker.length);
  const { error } = await supabase().storage.from("portfolio-assets").remove([path]); if (error) throw error;
 }
 function update<K extends keyof Portfolio>(key: K, value: Portfolio[K]) { setData(d => ({ ...d, [key]: value })); }
 function updateProject(id: string, patch: Partial<Project>) { update("projects", data.projects.map(p => p.id === id ? { ...p, ...patch } : p)); }
 function updateCertificate(id: string, patch: Partial<Certificate>) { update("certificates", data.certificates.map(c => c.id === id ? { ...c, ...patch } : c)); }

 if (!checked) return <main className="container py-24">Memeriksa sesi admin...</main>;
 if (!configured) return <main className="container py-24"><h1 className="text-3xl font-black">Konfigurasi Supabase diperlukan</h1><p className="muted mt-3">Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (atau NEXT_PUBLIC_SUPABASE_ANON_KEY lama) di .env.local, lalu restart server.</p></main>;
 if (!session) return <main className="container flex min-h-screen max-w-md flex-col justify-center"><h1 className="text-3xl font-black">Admin <span className="gradient-text">Login</span></h1><p className="muted mt-2">Gunakan akun yang UUID-nya sudah didaftarkan pada tabel portfolio_admins.</p><form onSubmit={login} className="card mt-6 grid gap-3 p-6"><input className={inputClass} type="email" placeholder="Email admin" value={email} onChange={e => setEmail(e.target.value)} required/><input className={inputClass} type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required/><button className="btn btn-primary">Login</button>{msg && <p role="alert" className="text-sm text-rose-400">{msg}</p>}</form><a href="/" className="muted mt-5 text-sm">← Kembali ke website</a></main>;

 const tabs = [{ id: "profile", label: "Profil & Kontak" }, { id: "skills", label: "Skills" }, { id: "projects", label: `Proyek (${data.projects.length})` }, { id: "certificates", label: `Sertifikat (${data.certificates.length})` }, { id: "experience", label: "Pendidikan & Pengalaman" }];
 return <main className="container py-8 md:py-10"><div className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs font-bold tracking-[.25em] text-indigo-400">PORTFOLIO CMS</p><h1 className="mt-2 text-3xl font-black">Dashboard Admin</h1><p className="muted mt-1 text-sm">Perubahan akan tampil di website setelah disimpan.</p></div><div className="flex gap-2"><a href="/" className="btn btn-outline">Lihat Website <ExternalLink size={15}/></a><button onClick={async () => { await supabase().auth.signOut(); setSession(false); }} className="btn btn-outline"><LogOut size={16}/> Keluar</button></div></div>
 <div className="mt-7 grid gap-5 lg:grid-cols-[220px_1fr]"><aside className="card h-fit p-3"><nav className="grid grid-cols-2 gap-2 lg:grid-cols-1">{tabs.map(t => <button key={t.id} onClick={() => setTab(t.id)} className={`rounded-xl px-3 py-3 text-left text-sm font-semibold ${tab === t.id ? "bg-indigo-500 text-white" : "muted hover:bg-white/5"}`}>{t.label}</button>)}</nav><div className="mt-4 border-t border-[var(--line)] pt-4"><p className="muted text-xs">Penyimpanan</p><p className="mt-1 text-sm font-semibold">Supabase Database + Storage</p></div></aside>
 <section className="card min-w-0 p-4 sm:p-6">
 {tab === "profile" && <div className="grid gap-4"><h2 className="text-xl font-bold">Profil, Hero & Kontak</h2><div className="grid gap-3 sm:grid-cols-2">{([ ["name","Nama lengkap"],["nickname","Nama panggilan"],["role","Badge hero"],["headline","Headline"],["location","Lokasi"],["school","Sekolah"],["major","Jurusan"],["className","Kelas"],["birthplace","Tempat lahir"],["birthdate","Tanggal lahir"],["address","Alamat"],["email","Email"],["whatsapp","WhatsApp (628...)"],["instagram","URL Instagram"],["facebook","URL Facebook"],["github","URL GitHub"],["linkedin","URL LinkedIn"] ] as const).map(([key,label]) => <label key={key} className="grid gap-1.5 text-sm">{label}<input className={inputClass} value={String(data[key] ?? "")} onChange={e => update(key, e.target.value as never)}/></label>)}</div><label className="grid gap-1.5 text-sm">Deskripsi / About<textarea className={inputClass} rows={4} value={data.bio} onChange={e => update("bio",e.target.value)}/></label><div className="grid gap-3 sm:grid-cols-2"><label className="grid gap-2 text-sm">Hobi<input className={inputClass} value={data.hobbies ?? ""} onChange={e => update("hobbies",e.target.value)}/></label><label className="grid gap-2 text-sm">Minat teknologi<input className={inputClass} value={data.interests ?? ""} onChange={e => update("interests",e.target.value)}/></label><label className="grid gap-2 text-sm sm:col-span-2">Tujuan karier<textarea className={inputClass} rows={2} value={data.careerGoal ?? ""} onChange={e => update("careerGoal",e.target.value)}/></label></div><div className="grid gap-4 sm:grid-cols-2"><div className="grid gap-2"><p className="text-sm font-semibold">Foto profil</p><img src={data.avatar} alt="Preview profil" className="h-36 w-36 rounded-2xl object-cover"/><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => e.target.files?.[0] && upload(e.target.files[0],url => update("avatar",url))}/></div><div className="grid content-start gap-2"><p className="text-sm font-semibold">CV (PDF)</p>{data.cv && <a className="text-sm text-indigo-400 underline" href={data.cv} target="_blank">Lihat CV saat ini</a>}<input type="file" accept="application/pdf" onChange={e => e.target.files?.[0] && upload(e.target.files[0],url => update("cv",url),"pdf")}/></div></div></div>}
 {tab === "skills" && <div className="grid gap-4"><div><h2 className="text-xl font-bold">Kelola Skills</h2><p className="muted mt-1 text-sm">Persentase merupakan estimasi yang bisa kamu sesuaikan.</p></div>{data.skills.map(s => <div key={s.id} className="grid gap-2 rounded-xl border border-[var(--line)] p-3 sm:grid-cols-[1fr_1fr_100px_auto]"><input aria-label="Nama skill" className={inputClass} value={s.name} onChange={e => update("skills",data.skills.map(x => x.id === s.id ? {...x,name:e.target.value}:x))}/><input aria-label="Kategori" className={inputClass} value={s.category} onChange={e => update("skills",data.skills.map(x => x.id === s.id ? {...x,category:e.target.value}:x))}/><input aria-label="Persentase" className={inputClass} type="number" min="0" max="100" value={s.level} onChange={e => update("skills",data.skills.map(x => x.id === s.id ? {...x,level:Math.min(100,Math.max(0,Number(e.target.value)))}:x))}/><button aria-label="Hapus skill" onClick={() => update("skills",data.skills.filter(x => x.id !== s.id))} className="text-rose-400"><Trash2/></button></div>)}<button className="btn btn-outline w-fit" onClick={() => update("skills",[...data.skills,{id:crypto.randomUUID(),name:"Skill baru",category:"Frontend",level:20}])}><Plus size={16}/> Tambah Skill</button></div>}
 {tab === "projects" && <div className="grid gap-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Kelola Proyek</h2><p className="muted mt-1 text-sm">Sembilan proyek awal adalah data demo. Ubah menjadi karya asli sebelum dipublikasikan.</p></div><button className="btn btn-primary" onClick={() => update("projects",[...data.projects,emptyProject()])}><Plus size={16}/> Tambah Proyek</button></div>{data.projects.map((p,i) => <article key={p.id} className="grid gap-3 rounded-2xl border border-[var(--line)] p-4"><div className="flex items-center justify-between"><p className="font-bold">Proyek {String(i+1).padStart(2,"0")}</p><button aria-label="Hapus proyek" onClick={() => update("projects",data.projects.filter(x => x.id !== p.id))} className="text-rose-400"><Trash2 size={18}/></button></div><div className="grid gap-3 sm:grid-cols-2"><label className="grid gap-1 text-sm">Nama proyek<input className={inputClass} value={p.title} onChange={e => updateProject(p.id,{title:e.target.value})}/></label><label className="grid gap-1 text-sm">Kategori<input className={inputClass} value={p.category} onChange={e => updateProject(p.id,{category:e.target.value})}/></label></div><label className="grid gap-1 text-sm">Deskripsi<textarea className={inputClass} rows={2} value={p.description} onChange={e => updateProject(p.id,{description:e.target.value})}/></label><label className="grid gap-1 text-sm">Teknologi (pisahkan koma)<input className={inputClass} value={p.tech.join(", ")} onChange={e => updateProject(p.id,{tech:e.target.value.split(",").map(x=>x.trim()).filter(Boolean)})}/></label><div className="grid gap-3 sm:grid-cols-2"><label className="grid gap-1 text-sm">Link demo<input className={inputClass} value={p.demo} onChange={e => updateProject(p.id,{demo:e.target.value})}/></label><label className="grid gap-1 text-sm">Link GitHub<input className={inputClass} value={p.github} onChange={e => updateProject(p.id,{github:e.target.value})}/></label></div><div className="flex flex-wrap items-center gap-3">{p.image && <img src={p.image} alt="Thumbnail proyek" className="h-20 w-32 rounded-lg object-cover"/>}<label className="btn btn-outline cursor-pointer"><ImageIcon size={16}/> Upload thumbnail<input hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={e => e.target.files?.[0] && upload(e.target.files[0],url => updateProject(p.id,{image:url}))}/></label>{p.image && <button className="text-xs text-rose-400 underline" onClick={async () => { try { await removeAsset(p.image); updateProject(p.id,{image:""}); setMsg("Thumbnail dihapus dari Storage. Simpan perubahan."); } catch { setMsg("Gagal menghapus file dari Storage."); } }}>Hapus gambar</button>}<label className="flex items-center gap-2 text-sm"><input className="h-4 w-4" type="checkbox" checked={!!p.isDemo} onChange={e => updateProject(p.id,{isDemo:e.target.checked})}/> Tandai sebagai data demo</label></div></article>)}</div>}
 {tab === "experience" && <div className="grid gap-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Pendidikan & Pengalaman</h2><p className="muted mt-1 text-sm">Isi pengalaman nyata seperti PKL, organisasi, lomba, freelance, atau proyek.</p></div><button className="btn btn-primary" onClick={() => update("experiences",[...(data.experiences ?? []),{id:crypto.randomUUID(),period:"2026",title:"Pengalaman baru",organization:"Nama organisasi / tempat",description:"Deskripsi pengalaman",category:"Pengalaman"}])}><Plus size={16}/> Tambah Riwayat</button></div>{(data.experiences ?? []).map((x,i) => <article key={x.id} className="grid gap-3 rounded-2xl border border-[var(--line)] p-4"><div className="flex items-center justify-between"><p className="font-bold">Riwayat {i+1}</p><button aria-label="Hapus riwayat" onClick={() => update("experiences",(data.experiences ?? []).filter(y => y.id !== x.id))} className="text-rose-400"><Trash2 size={18}/></button></div><div className="grid gap-3 sm:grid-cols-2">{([["period","Periode"],["title","Jabatan / kegiatan"],["organization","Instansi / organisasi"],["category","Kategori"]] as const).map(([key,label]) => <label key={key} className="grid gap-1 text-sm">{label}<input className={inputClass} value={x[key]} onChange={e => update("experiences",(data.experiences ?? []).map(y => y.id === x.id ? {...y,[key]:e.target.value}:y))}/></label>)}</div><label className="grid gap-1 text-sm">Deskripsi<textarea className={inputClass} rows={3} value={x.description} onChange={e => update("experiences",(data.experiences ?? []).map(y => y.id === x.id ? {...y,description:e.target.value}:y))}/></label></article>)}</div>}
 {tab === "certificates" && <div className="grid gap-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Kelola Sertifikat</h2><p className="muted mt-1 text-sm">Tambahkan hanya sertifikat yang benar-benar kamu miliki.</p></div><button className="btn btn-primary" onClick={() => update("certificates",[...data.certificates,emptyCertificate()])}><Plus size={16}/> Tambah Sertifikat</button></div>{data.certificates.length === 0 && <p className="muted rounded-xl border border-dashed border-[var(--line)] p-6 text-center">Belum ada sertifikat.</p>}{data.certificates.map(c => <article key={c.id} className="grid gap-3 rounded-2xl border border-[var(--line)] p-4"><div className="flex items-center justify-between"><h3 className="font-bold">{c.title}</h3><button aria-label="Hapus sertifikat" onClick={() => update("certificates",data.certificates.filter(x => x.id !== c.id))} className="text-rose-400"><Trash2 size={18}/></button></div><div className="grid gap-3 sm:grid-cols-2">{([["title","Nama sertifikat"],["issuer","Penyelenggara"],["date","Tanggal penerbitan"],["category","Kategori"],["verify","Link verifikasi"]] as const).map(([key,label]) => <label key={key} className="grid gap-1 text-sm">{label}<input className={inputClass} value={c[key]} onChange={e => updateCertificate(c.id,{[key]:e.target.value})}/></label>)}</div><label className="grid gap-1 text-sm">Deskripsi<textarea className={inputClass} rows={2} value={c.description} onChange={e => updateCertificate(c.id,{description:e.target.value})}/></label><div className="flex flex-wrap items-center gap-3">{c.image && <img src={c.image} alt="Preview sertifikat" className="h-20 w-32 rounded-lg object-cover"/>}<label className="btn btn-outline cursor-pointer"><Upload size={16}/> Upload gambar<input hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={e => e.target.files?.[0] && upload(e.target.files[0],url => updateCertificate(c.id,{image:url}))}/></label>{c.image && <button className="text-xs text-rose-400 underline" onClick={async () => { try { await removeAsset(c.image); updateCertificate(c.id,{image:""}); setMsg("Gambar sertifikat dihapus dari Storage. Simpan perubahan."); } catch { setMsg("Gagal menghapus file dari Storage."); } }}>Hapus gambar</button>}</div></article>)}</div>}
 <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-[var(--line)] pt-5"><button disabled={busy} onClick={save} className="btn btn-primary disabled:opacity-50"><Save size={17}/>{busy ? "Memproses..." : "Simpan Perubahan"}</button>{msg && <p role="status" className="text-sm text-indigo-300">{msg}</p>}</div>
 </section></div></main>;
}
