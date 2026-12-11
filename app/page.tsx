import PortfolioSite from "@/components/portfolio-site";
import { createClient } from "@/lib/supabase/server";
import { defaultPortfolio } from "@/lib/default-data";
export const revalidate = 0;
export default async function Page(){
  let portfolio = defaultPortfolio;
  try { const supabase = await createClient(); const {data} = await supabase.from("portfolio_content").select("content").eq("id",1).maybeSingle(); if(data?.content && Object.keys(data.content).length) portfolio = {...defaultPortfolio,...data.content}; } catch {}
  return <PortfolioSite initialData={portfolio}/>;
}
