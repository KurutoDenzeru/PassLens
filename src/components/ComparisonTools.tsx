// Comparison toolbar: shadcn Input and Select control the static comparison
// table rows. Filter state stays in the URL query, and CSV exports all rows.
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const CATEGORIES: { value: string; label: string }[] = [
  { value: "all", label: "All categories" },
  { value: "pricing", label: "Pricing" },
  { value: "limits", label: "Limits" },
  { value: "models", label: "Models" },
  { value: "terms", label: "Terms" },
  { value: "privacy", label: "Privacy & hosting" },
  { value: "api", label: "API & routing" },
  { value: "performance", label: "Performance" },
];

const csvCell = (text: string): string => '"' + text.replace(/"/g, '""') + '"';

const cleanText = (cell: Element): string => {
  const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
  const parts: string[] = [];
  let node = walker.nextNode();
  while (node) {
    const value = node.textContent?.trim();
    if (value) parts.push(value);
    node = walker.nextNode();
  }
  return parts.join(" ").replace(/\s+/g, " ").trim();
};

export function ComparisonTools() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [count, setCount] = useState({ visible: 18, total: 18 });
  const [ready, setReady] = useState(false);
  const rowsRef = useRef<HTMLElement[]>([]);

  useEffect(() => {
    rowsRef.current = [...document.querySelectorAll<HTMLElement>(".cmp__body .cmp__row")];
    const params = new URLSearchParams(location.search);
    const initialQuery = params.get("q") ?? "";
    const requestedCategory = params.get("cat") ?? "all";
    const initialCategory = CATEGORIES.some((item) => item.value === requestedCategory)
      ? requestedCategory
      : "all";
    setQuery(initialQuery);
    setCategory(initialCategory);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const term = query.trim().toLowerCase();
    let visible = 0;
    rowsRef.current.forEach((row) => {
      const matchCategory = category === "all" || row.dataset.category === category;
      const matchTerm = !term || (row.textContent ?? "").toLowerCase().includes(term);
      const show = matchCategory && matchTerm;
      row.hidden = !show;
      if (show) visible += 1;
    });
    setCount({ visible, total: rowsRef.current.length });
    const url = new URL(location.href);
    if (query.trim()) url.searchParams.set("q", query.trim());
    else url.searchParams.delete("q");
    if (category !== "all") url.searchParams.set("cat", category);
    else url.searchParams.delete("cat");
    history.replaceState(null, "", url);
  }, [query, category, ready]);

  const downloadCsv = () => {
    const table = document.querySelector<HTMLElement>(".cmp__table");
    if (!table) return;
    const headerCells = [...table.querySelectorAll<HTMLElement>(".cmp__head .cmp__row > *")].filter(
      (cell) => !cell.hidden,
    );
    const lines = [headerCells.map(cleanText).map(csvCell).join(",")];
    rowsRef.current.forEach((row) => {
      lines.push([...row.children].map(cleanText).map(csvCell).join(","));
    });
    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = href;
    link.download = "passlens-deepseek-passes.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(href);
  };

  return (
    <>
      <search className="cmp-tools" aria-label="Filter pass comparison">
        <label className="cmp-tools__field cmp-tools__field--search" htmlFor="cmp-search">
          <span className="cmp-tools__label">Search features</span>
          <Input
            className="cmp-tools__input"
            id="cmp-search"
            name="feature-search"
            type="search"
            placeholder="Search features…"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-controls="cmp-table"
          />
        </label>
        <div className="cmp-tools__field">
          <span className="cmp-tools__label" id="cmp-category-label">
            Category
          </span>
          <Select
            items={CATEGORIES}
            value={category}
            onValueChange={(value) => setCategory(value ?? "all")}
          >
            <SelectTrigger className="cmp-tools__select" aria-labelledby="cmp-category-label">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button className="cmp-tools__csv" variant="outline" type="button" onClick={downloadCsv}>
          Download CSV
        </Button>
        <output className="cmp-tools__count" aria-live="polite">
          {count.visible} of {count.total} features
        </output>
      </search>
      <p className="cmp__empty" hidden={count.visible > 0}>
        No features match this filter. Clear the search or choose All categories.
      </p>
    </>
  );
}
