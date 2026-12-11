import type { Portfolio } from "@/types/portfolio";
const tech = ["HTML", "CSS", "JavaScript"];
export const defaultPortfolio: Portfolio = {
 name:"Nama Lengkap", nickname:"Nama Panggilan", role:"SMK STUDENT | SOFTWARE ENGINEERING", headline:"Future Software Developer · Web Developer · Tech Enthusiast",
 bio:"Saya adalah pelajar SMK jurusan Rekayasa Perangkat Lunak yang tertarik pada teknologi, pemrograman, dan pengembangan aplikasi. Saya senang mempelajari hal baru dan membangun proyek digital.",
 location:"Kota, Indonesia", school:"Nama SMK", major:"Rekayasa Perangkat Lunak", className:"XI RPL", email:"hello@example.com", whatsapp:"628xxxxxxxxxx", instagram:"https://instagram.com/username", github:"https://github.com/username", linkedin:"", avatar:"https://images.unsplash.com/photo-1535713875002-d1d0cf377e0e?auto=format&fit=crop&w=700&q=80", cv:"",
 skills:[...tech.map((name,i)=>({id:`s${i}`,name,category:"Frontend",level:55})), ...["React.js","Next.js","Tailwind CSS","Node.js","PHP","MySQL","Git","GitHub"].map((name,i)=>({id:`s${i+3}`,name,category:i<3?"Frontend":i<6?"Backend":"Tools",level:40}))],
 projects:[
 ["Personal Portfolio Website","Website portofolio pribadi modern dan responsif.","Web","Next.js, TypeScript, Tailwind CSS"],
 ["Website E-Commerce","Katalog produk dan alur keranjang belanja.","Web","React, Tailwind CSS, Node.js"],
 ["Aplikasi Kasir / POS","Pengelolaan transaksi, produk, dan laporan penjualan.","App","JavaScript, PHP, MySQL"],
 ["Website Sekolah","Profil sekolah, berita, galeri, dan informasi akademik.","Web","HTML, CSS, JavaScript"],
 ["Manajemen Data Siswa","Pengelolaan data siswa, kelas, dan akademik.","App","PHP, MySQL, Bootstrap"],
 ["Website Downloader Media","Antarmuka downloader untuk sumber media yang didukung secara legal.","Web","Next.js, TypeScript, API"],
 ["Aplikasi To-Do List","Manajemen tugas dengan status dan penyimpanan lokal.","App","React, JavaScript, LocalStorage"],
 ["Website Blog / Artikel","Publikasi artikel dan pengelolaan konten.","Web","Next.js, Tailwind CSS"],
 ["Aplikasi Inventaris Barang","Pencatatan stok, barang masuk, keluar, dan laporan.","App","PHP, MySQL, Bootstrap"]
 ].map((p,i)=>({id:`p${i+1}`,title:p[0],description:p[1],category:p[2],tech:p[3].split(", "),image:["https://images.unsplash.com/photo-1498050108023-c5249f4df085","https://images.unsplash.com/photo-1556742049-0cfed4f6a45d","https://images.unsplash.com/photo-1553877522-43269d4ea984","https://images.unsplash.com/photo-1509062522246-3755977927d7","https://images.unsplash.com/photo-1454165804606-c3d57bc86b40","https://images.unsplash.com/photo-1519389950473-47ba0277781c","https://images.unsplash.com/photo-1516321318423-f06f85e504b3","https://images.unsplash.com/photo-1499951360447-b19be8fe80f5","https://images.unsplash.com/photo-1551288049-bebda4e38f71"][i]+"?auto=format&fit=crop&w=900&q=80",demo:"",github:"",isDemo:true})),
 certificates:[],
 experiences:[{id:"exp-1",period:"2024 — Sekarang",title:"Pelajar SMK",organization:"Nama SMK · Rekayasa Perangkat Lunak",description:"Mempelajari dasar pemrograman, pengembangan website, database, dan teknologi aplikasi.",category:"Pendidikan"}]
};
