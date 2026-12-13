import type { CSSProperties } from 'react';
import { Infinity, Layers, Shield, Activity, Server, Wrench, Network, BrainCircuit, Database, Award } from 'lucide-react';

/*
 * Display-only showcase of role-based certification paths.
 * Nothing here is clickable — it simply presents the certifications we cover.
 */

const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons';
const devicon = (name: string, variant = 'original') => `${DEVICON}/${name}/${name}-${variant}.svg`;

type Shape = 'hex' | 'circle' | 'shield' | 'square';

const SHAPES: Record<Shape, CSSProperties> = {
  hex: { clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' },
  shield: { clipPath: 'polygon(50% 0%, 100% 12%, 100% 68%, 50% 100%, 0% 68%, 0% 12%)' },
  circle: { borderRadius: '9999px' },
  square: { borderRadius: '14px' },
};

type VendorKey =
  | 'aws' | 'gcp' | 'azure' | 'cncf' | 'linux' | 'docker' | 'hashicorp' | 'redhat'
  | 'isc2' | 'comptia' | 'prometheus' | 'juniper' | 'cisco' | 'tensorflow';

const VENDORS: Record<VendorKey, { label: string; logo?: string; initials?: string; shape: Shape; color: string }> = {
  aws:        { label: 'AWS',              logo: devicon('amazonwebservices', 'original-wordmark'), shape: 'hex',    color: 'from-amber-400 to-orange-600' },
  gcp:        { label: 'Google Cloud',     logo: devicon('googlecloud'), shape: 'circle', color: 'from-sky-400 to-blue-600' },
  azure:      { label: 'Microsoft',        logo: devicon('azure'),       shape: 'shield', color: 'from-blue-500 to-indigo-700' },
  cncf:       { label: 'CNCF',             logo: devicon('kubernetes'),  shape: 'hex',    color: 'from-blue-400 to-sky-600' },
  linux:      { label: 'Linux Foundation', logo: devicon('linux'),       shape: 'square', color: 'from-slate-600 to-slate-900' },
  docker:     { label: 'Docker',           logo: devicon('docker'),      shape: 'square', color: 'from-sky-400 to-cyan-600' },
  hashicorp:  { label: 'HashiCorp',        logo: devicon('terraform'),   shape: 'shield', color: 'from-violet-500 to-purple-700' },
  redhat:     { label: 'Red Hat',          logo: devicon('redhat'),      shape: 'square', color: 'from-red-500 to-rose-700' },
  isc2:       { label: 'ISC2',             initials: 'ISC2', shape: 'square', color: 'from-emerald-500 to-green-700' },
  comptia:    { label: 'CompTIA',          initials: 'CT',   shape: 'circle', color: 'from-red-500 to-red-700' },
  prometheus: { label: 'Prometheus',       logo: devicon('prometheus'),  shape: 'circle', color: 'from-orange-500 to-red-600' },
  juniper:    { label: 'Juniper',          initials: 'JN',   shape: 'hex',    color: 'from-emerald-500 to-teal-700' },
  cisco:      { label: 'Cisco',            initials: 'CS',   shape: 'circle', color: 'from-cyan-500 to-blue-700' },
  tensorflow: { label: 'TensorFlow',       logo: devicon('tensorflow'),  shape: 'hex',    color: 'from-orange-400 to-amber-600' },
};

type Badge = { code: string; name: string; vendor: VendorKey; tier: string };

const B: Record<string, Badge> = {
  lfce:        { code: 'LFCE',                  name: 'Linux Foundation Certified Engineer', vendor: 'linux', tier: 'Engineer' },
  lfcs:        { code: 'LFCS',                  name: 'Linux Foundation Certified System Administrator', vendor: 'linux', tier: 'SysAdmin' },
  terraform:   { code: 'Terraform Associate',   name: 'HashiCorp Certified: Terraform Associate', vendor: 'hashicorp', tier: 'Associate' },
  kcna:        { code: 'KCNA',                  name: 'Kubernetes and Cloud Native Associate', vendor: 'cncf', tier: 'Associate' },
  ckad:        { code: 'CKAD',                  name: 'Certified Kubernetes Application Developer', vendor: 'cncf', tier: 'Developer' },
  cka:         { code: 'CKA',                   name: 'Certified Kubernetes Administrator', vendor: 'cncf', tier: 'Admin' },
  cks:         { code: 'CKS',                   name: 'Certified Kubernetes Security Specialist', vendor: 'cncf', tier: 'Security' },
  dca:         { code: 'Docker DCA',            name: 'Docker Certified Associate', vendor: 'docker', tier: 'Associate' },
  rhce:        { code: 'RHCE',                  name: 'Red Hat Certified Engineer', vendor: 'redhat', tier: 'Engineer' },
  awsDevops:   { code: 'DevOps Engineer',       name: 'AWS Certified DevOps Engineer – Professional', vendor: 'aws', tier: 'Professional' },
  awsSap:      { code: 'Solutions Architect',   name: 'AWS Certified Solutions Architect – Professional', vendor: 'aws', tier: 'Professional' },
  awsSec:      { code: 'Security',              name: 'AWS Certified Security – Specialty', vendor: 'aws', tier: 'Specialty' },
  awsSysops:   { code: 'SysOps Admin',          name: 'AWS Certified SysOps Administrator – Associate', vendor: 'aws', tier: 'Associate' },
  awsNet:      { code: 'Adv. Networking',       name: 'AWS Certified Advanced Networking – Specialty', vendor: 'aws', tier: 'Specialty' },
  awsMl:       { code: 'Machine Learning',      name: 'AWS Certified Machine Learning – Specialty', vendor: 'aws', tier: 'Specialty' },
  awsDe:       { code: 'Data Engineer',         name: 'AWS Certified Data Engineer – Associate', vendor: 'aws', tier: 'Associate' },
  gcpDevops:   { code: 'DevOps Engineer',       name: 'Google Cloud Professional Cloud DevOps Engineer', vendor: 'gcp', tier: 'Professional' },
  gcpArch:     { code: 'Cloud Architect',       name: 'Google Cloud Professional Cloud Architect', vendor: 'gcp', tier: 'Professional' },
  gcpSec:      { code: 'Security Engineer',     name: 'Google Cloud Professional Cloud Security Engineer', vendor: 'gcp', tier: 'Professional' },
  gcpAce:      { code: 'Assoc. Cloud Engineer', name: 'Google Cloud Associate Cloud Engineer', vendor: 'gcp', tier: 'Associate' },
  gcpNet:      { code: 'Network Engineer',      name: 'Google Cloud Professional Cloud Network Engineer', vendor: 'gcp', tier: 'Professional' },
  gcpMl:       { code: 'ML Engineer',           name: 'Google Cloud Professional Machine Learning Engineer', vendor: 'gcp', tier: 'Professional' },
  gcpDe:       { code: 'Data Engineer',         name: 'Google Cloud Professional Data Engineer', vendor: 'gcp', tier: 'Professional' },
  az400:       { code: 'AZ-400',                name: 'Microsoft Certified: DevOps Engineer Expert', vendor: 'azure', tier: 'Expert' },
  az305:       { code: 'AZ-305',                name: 'Microsoft Certified: Azure Solutions Architect Expert', vendor: 'azure', tier: 'Expert' },
  az500:       { code: 'AZ-500',                name: 'Microsoft Certified: Azure Security Engineer Associate', vendor: 'azure', tier: 'Associate' },
  az104:       { code: 'AZ-104',                name: 'Microsoft Certified: Azure Administrator Associate', vendor: 'azure', tier: 'Associate' },
  az700:       { code: 'AZ-700',                name: 'Microsoft Certified: Azure Network Engineer Associate', vendor: 'azure', tier: 'Associate' },
  ai102:       { code: 'AI-102',                name: 'Microsoft Certified: Azure AI Engineer Associate', vendor: 'azure', tier: 'Associate' },
  dp203:       { code: 'DP-203',                name: 'Microsoft Certified: Azure Data Engineer Associate', vendor: 'azure', tier: 'Associate' },
  cissp:       { code: 'CISSP',                 name: 'Certified Information Systems Security Professional', vendor: 'isc2', tier: 'Professional' },
  secPlus:     { code: 'Security+',             name: 'CompTIA Security+', vendor: 'comptia', tier: 'Core' },
  linuxPlus:   { code: 'Linux+',                name: 'CompTIA Linux+', vendor: 'comptia', tier: 'Core' },
  dataPlus:    { code: 'Data+',                 name: 'CompTIA Data+', vendor: 'comptia', tier: 'Core' },
  pca:         { code: 'PCA',                   name: 'Prometheus Certified Associate', vendor: 'prometheus', tier: 'Associate' },
  jncip:       { code: 'JNCIP-Cloud',           name: 'Juniper Networks Certified Professional – Cloud', vendor: 'juniper', tier: 'Professional' },
  ccnp:        { code: 'CCNP',                  name: 'Cisco Certified Network Professional', vendor: 'cisco', tier: 'Professional' },
  tfDev:       { code: 'TF Developer',          name: 'TensorFlow Developer Certificate', vendor: 'tensorflow', tier: 'Developer' },
};

const ROLES: { name: string; icon: any; pill: string; badges: Badge[] }[] = [
  { name: 'Cloud DevOps Engineer', icon: Infinity, pill: 'bg-rose-50 text-rose-700 ring-rose-200',
    badges: [B.lfce, B.terraform, B.kcna, B.ckad, B.dca, B.rhce, B.awsDevops, B.gcpDevops, B.az400] },
  { name: 'Cloud Solutions Architect', icon: Layers, pill: 'bg-violet-50 text-violet-700 ring-violet-200',
    badges: [B.dca, B.kcna, B.cka, B.lfcs, B.awsSap, B.gcpArch, B.az305] },
  { name: 'Cloud Security Specialist', icon: Shield, pill: 'bg-teal-50 text-teal-700 ring-teal-200',
    badges: [B.cissp, B.secPlus, B.cks, B.awsSec, B.gcpSec, B.az500] },
  { name: 'Site Reliability Engineer', icon: Activity, pill: 'bg-orange-50 text-orange-700 ring-orange-200',
    badges: [B.lfce, B.kcna, B.pca, B.awsSysops, B.gcpAce, B.az104] },
  { name: 'Platform Engineer', icon: Server, pill: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    badges: [B.lfce, B.terraform, B.cka, B.dca, B.rhce, B.awsDevops, B.gcpDevops, B.az400] },
  { name: 'Operations Engineer', icon: Wrench, pill: 'bg-sky-50 text-sky-700 ring-sky-200',
    badges: [B.lfce, B.rhce, B.linuxPlus, B.awsSysops, B.gcpAce, B.az104] },
  { name: 'Network Engineer', icon: Network, pill: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
    badges: [B.jncip, B.ccnp, B.awsNet, B.gcpNet, B.az700] },
  { name: 'Machine Learning Engineer', icon: BrainCircuit, pill: 'bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-200',
    badges: [B.tfDev, B.dataPlus, B.awsMl, B.gcpMl, B.ai102] },
  { name: 'Data Engineer', icon: Database, pill: 'bg-amber-50 text-amber-700 ring-amber-200',
    badges: [B.awsDe, B.gcpDe, B.dp203] },
];

function ShowcaseBadge({ badge }: { badge: Badge }) {
  const v = VENDORS[badge.vendor];
  return (
    <div title={`${badge.name} (${v.label})`} className="w-[84px] flex flex-col items-center select-none">
      <div className="drop-shadow-[0_4px_6px_rgba(17,21,33,0.18)]">
        <div style={SHAPES[v.shape]} className={`w-[66px] h-[72px] bg-gradient-to-br ${v.color} flex flex-col items-center justify-center gap-1`}>
          <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center p-1.5 ring-2 ring-white/40">
            {v.logo
              ? <img src={v.logo} alt="" className="w-full h-full object-contain" loading="lazy" />
              : <span className="text-[9px] font-extrabold text-ink-800 tracking-tight">{v.initials}</span>}
          </div>
          <span className="text-[7.5px] font-bold uppercase tracking-wider text-white/95 leading-none">{badge.tier}</span>
        </div>
      </div>
      <span className="mt-2 text-[11px] font-semibold text-ink-700 text-center leading-tight line-clamp-2">{badge.code}</span>
      <span className="text-[10px] text-ink-400 text-center leading-tight">{v.label}</span>
    </div>
  );
}

export function RoleShowcase() {
  const unique = new Set(ROLES.flatMap(r => r.badges.map(b => b.name))).size;

  return (
    <section id="paths" className="pt-14 scroll-mt-20">
      <div className="card overflow-hidden">
        <div className="relative px-6 md:px-8 py-7 bg-gradient-to-r from-brand-50 via-white to-violet-50 border-b border-ink-200">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="eyebrow flex items-center gap-1.5"><Award className="w-3.5 h-3.5 text-brand-600" /> Role-based certifications</p>
              <h2 className="text-2xl md:text-3xl font-bold mt-1">DevOps &amp; Cloud certification paths</h2>
              <p className="text-ink-500 mt-1.5 text-sm">The certifications we prepare you for, organised by job role.</p>
            </div>
            <div className="flex gap-6 text-sm">
              <div><div className="text-2xl font-display font-bold text-ink-900">{ROLES.length}</div><div className="text-ink-500 text-xs">Job roles</div></div>
              <div><div className="text-2xl font-display font-bold text-ink-900">{unique}</div><div className="text-ink-500 text-xs">Certifications</div></div>
              <div><div className="text-2xl font-display font-bold text-ink-900">{Object.keys(VENDORS).length}</div><div className="text-ink-500 text-xs">Vendors</div></div>
            </div>
          </div>
        </div>

        <div className="divide-y divide-ink-100">
          {ROLES.map(role => (
            <div key={role.name} className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-4 md:gap-6 items-center px-6 md:px-8 py-6">
              <div className={`inline-flex items-center gap-2.5 self-start md:self-center rounded-full px-4 py-2.5 ring-1 ${role.pill}`}>
                <role.icon className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm font-semibold leading-tight">{role.name}</span>
              </div>
              <div className="flex flex-wrap gap-x-2 gap-y-5">
                {role.badges.map(b => <div key={b.name}><ShowcaseBadge badge={b} /></div>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
