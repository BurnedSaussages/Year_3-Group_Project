import Link from "next/link";
import {
  Tag,
  Tags,
  PlusCircle,
  FileWarning,
  Pencil,
  Layers
} from "lucide-react";
import styles from "../../styles/admin-home.module.css";

export default function AdminDashboard() {
  const adminItems = [
    { label: "Add Game", href: "/admin/games/add", icon: <PlusCircle /> },
    { label: "Modify Games", href: "/admin/games/edit", icon: <Pencil /> },
    { label: "Add Tag", href: "/admin/tags/add", icon: <Tag /> },
    { label: "Modify Tags", href: "/admin/tags/edit", icon: <Tags /> },
    { label: "Review Reports", href: "/admin/reports", icon: <FileWarning /> }
  ];

  return (
    <div className={styles.page}>
      <div className={styles.grid}>
        {adminItems.map((item) => (
          <Link key={item.href} href={item.href} className={styles.card}>
            <div className={styles.iconWrapper}>{item.icon}</div>
            <div className={styles.label}>{item.label}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
