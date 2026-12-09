import { Check, Sparkles, Zap, ShieldCheck } from 'lucide-react';
import './Pricing.css';

const features = [
  {label:'Resume upload and analysis',free:true,premium:true},
  {label:'Job description text analysis',free:'2 per day',premium:'Unlimited'},
  {label:'Match score and skill comparison',free:true,premium:true},
  {label:'AI Resume Tailoring',free:true,premium:true},
  {label:'Job description image extraction',free:false,premium:true},
];

export default function Pricing() {
  return <div className="pricing-page">
    <div className="pricing-heading"><div className="eyebrow">SIMPLE, TRANSPARENT PLANS</div><h1>Choose your career toolkit.</h1><p>Start free. Upgrade when you need more room to analyze.</p></div>
    <div className="pricing-grid">
      <section className="pricing-card"><div className="pricing-card-top"><div className="pricing-icon free-icon"><ShieldCheck/></div><span className="current-plan">CURRENT PLAN</span></div><h2>Free</h2><p className="pricing-description">Everything you need to get started.</p><div className="pricing-price">₹0 <small>/ forever</small></div><button className="pricing-current-btn" disabled>Your current plan</button><div className="pricing-divider"/><strong className="included-title">WHAT'S INCLUDED</strong><ul>{features.map(f=><li key={f.label} className={f.free===false?'not-included':''}><Check size={15}/><span>{f.label}</span><b>{typeof f.free==='string'?f.free:''}</b></li>)}</ul></section>
      <section className="pricing-card premium-card"><div className="premium-glow"/><div className="pricing-card-top"><div className="pricing-icon premium-icon"><Sparkles/></div><span className="popular-tag">MORE FLEXIBILITY</span></div><h2>Premium</h2><p className="pricing-description">For more in-depth job preparation.</p><div className="pricing-price">Coming soon <small></small></div><button className="premium-coming-btn" disabled><Zap size={15}/> Premium coming soon</button><div className="pricing-divider"/><strong className="included-title">EVERYTHING IN FREE, PLUS</strong><ul>{features.map(f=><li key={f.label}><Check size={15}/><span>{f.label}</span><b>{typeof f.premium==='string'?f.premium:''}</b></li>)}</ul></section>
    </div>
    <div className="pricing-note"><ShieldCheck size={17}/><p><strong>Fair and simple:</strong> AI Resume Tailoring and resume upload are available equally on both plans. Premium only expands daily JD analysis and adds image-based JD extraction.</p></div>
  </div>;
}
