import { company } from "@/lib/company";

export function Footer() {
  return (
    <footer className="footer">
      <strong>{company.name}</strong>
      <span>{company.address}</span>
      <span>KVK {company.kvk}</span>
      <span>© {new Date().getFullYear()}</span>
    </footer>
  );
}
