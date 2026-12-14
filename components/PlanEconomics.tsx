"use client";

import { useMemo, useState } from "react";
import { allocatePfoWorkBudget, calculatePlanEconomics, recommendPlanAgents } from "@/lib/plan-idea-economics.mjs";
import MarketplaceDraftWorkspace from "@/components/MarketplaceDraftWorkspace";

function numeric(value:string){const parsed=Number(value);return Number.isFinite(parsed)&&parsed>=0?parsed:0;}
function pi(value:number|null){return value===null?"—":value.toFixed(6)+" Pi";}

export default function PlanEconomics(){
 const [setup,setSetup]=useState("0");
 const [monthlyCost,setMonthlyCost]=useState("0");
 const [monthlyRevenue,setMonthlyRevenue]=useState("0");
 const [months,setMonths]=useState("12");
 const [confidence,setConfidence]=useState("70");
 const [budget,setBudget]=useState("0");
 const result=useMemo(()=>calculatePlanEconomics({
   oneTimeCost:numeric(setup),monthlyOperatingCost:numeric(monthlyCost),expectedMonthlyRevenue:numeric(monthlyRevenue),
   horizonMonths:numeric(months),confidencePct:numeric(confidence),pfoBudgetPoints:numeric(budget),currency:"Pi"
 }),[setup,monthlyCost,monthlyRevenue,months,confidence,budget]);
 const allocation=useMemo(()=>allocatePfoWorkBudget(numeric(budget)),[budget]);
 const suggestions=useMemo(()=>recommendPlanAgents(result),[result]);
 return <main className="page">
  <div className="top">FORESIGHT PATHS · AGENT ECONOMY</div>
  <section className="card">
   <p>CREATOR WORKSPACE / PLANNING ONLY</p>
   <h1>PFO Agent Economy</h1>
   <p>Estimate a project's costs, Pi-denominated revenue assumptions and an internal PFOs work budget. Every figure is an assumption supplied by the user, not a market quote or wallet balance.</p>
   <div className="economics-grid">
    <label>One-time setup cost (Pi)<input type="number" min="0" step="0.000001" value={setup} onChange={e=>setSetup(e.target.value)}/></label>
    <label>Monthly operating cost (Pi)<input type="number" min="0" step="0.000001" value={monthlyCost} onChange={e=>setMonthlyCost(e.target.value)}/></label>
    <label>Expected monthly revenue (Pi)<input type="number" min="0" step="0.000001" value={monthlyRevenue} onChange={e=>setMonthlyRevenue(e.target.value)}/></label>
    <label>Horizon (months, max 120)<input type="number" min="1" max="120" step="1" value={months} onChange={e=>setMonths(e.target.value)}/></label>
    <label>Confidence assumption (%)<input type="number" min="0" max="100" step="1" value={confidence} onChange={e=>setConfidence(e.target.value)}/></label>
    <label>Internal PFOs planning budget<input type="number" min="0" step="1" value={budget} onChange={e=>setBudget(e.target.value)}/></label>
   </div>
   <div className="economics-results">
    <div><small>Total cost</small><strong>{pi(result.totalCost)}</strong></div>
    <div><small>Gross revenue assumption</small><strong>{pi(result.grossRevenue)}</strong></div>
    <div><small>Risk-adjusted revenue</small><strong>{pi(result.riskAdjustedRevenue)}</strong></div>
    <div><small>Expected net (assumption)</small><strong>{pi(result.expectedNet)}</strong></div>
    <div><small>Break-even monthly revenue</small><strong>{pi(result.breakEvenMonthlyRevenue)}</strong></div>
    <div><small>ROI (assumption)</small><strong>{result.roiPct===null?"—":result.roiPct.toFixed(2)+"%"}</strong></div>
   </div>
   <p className="notice">Planning only: no Pi is charged, no PFO/PFOs balance is read or changed, no FX conversion is used, and no agent is executed.</p>
   <h2>Internal PFOs work-budget allocation</h2>
   <p>Budget total: {allocation.budgetPoints.toLocaleString()} PFOs · <strong>{allocation.status}</strong></p>
   <div className="economics-grid">
    {allocation.allocations.map(item=><div className="economics-row" key={item.key}><strong>{item.key}</strong><span>{item.sharePct}%</span><span>{item.pfoPoints.toLocaleString()} PFOs</span></div>)}
   </div>
   <h2>Suggested agents</h2>
   {suggestions.map((item,index)=><div className="economics-agent" key={item.title}><strong>{index+1}. {item.title}</strong><p>{item.reason}</p><span className="draft-badge">{item.status}</span></div>)}
  </section>
  <MarketplaceDraftWorkspace />
 </main>;
}
