import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DataTable, type DataTableColumn } from "../data-table";

interface Member {
  id: string;
  name: string;
  projects: number;
}

const members: Member[] = [
  { id: "m1", name: "Kavya", projects: 5 },
  { id: "m2", name: "Asha", projects: 12 },
  { id: "m3", name: "Rohan", projects: 8 },
];

const columns: DataTableColumn<Member>[] = [
  { key: "name", header: "Name", accessor: (row) => row.name, sortable: true },
  {
    key: "projects",
    header: "Projects",
    accessor: (row) => row.projects,
    sortable: true,
    align: "end",
  },
];

function bodyRowNames(): string[] {
  const rows = screen.getAllByRole("row").slice(1); // drop header row
  return rows.map(
    (row) => within(row).getAllByRole("cell")[0]?.textContent ?? "",
  );
}

describe("DataTable sorting", () => {
  it("cycles asc → desc → original order and reports aria-sort", async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();
    render(
      <DataTable
        aria-label="Members"
        columns={columns}
        data={members}
        rowKey={(row) => row.id}
        onSortChange={onSortChange}
      />,
    );
    expect(bodyRowNames()).toEqual(["Kavya", "Asha", "Rohan"]);

    const nameHeader = screen.getByRole("columnheader", { name: /Name/ });
    await user.click(screen.getByRole("button", { name: /Name/ }));
    expect(bodyRowNames()).toEqual(["Asha", "Kavya", "Rohan"]);
    expect(nameHeader).toHaveAttribute("aria-sort", "ascending");

    await user.click(screen.getByRole("button", { name: /Name/ }));
    expect(bodyRowNames()).toEqual(["Rohan", "Kavya", "Asha"]);
    expect(nameHeader).toHaveAttribute("aria-sort", "descending");

    await user.click(screen.getByRole("button", { name: /Name/ }));
    expect(bodyRowNames()).toEqual(["Kavya", "Asha", "Rohan"]);
    expect(nameHeader).toHaveAttribute("aria-sort", "none");
    expect(onSortChange).toHaveBeenLastCalledWith(null);
  });

  it("sorts numbers numerically, not lexically", async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        aria-label="Members"
        columns={columns}
        data={members}
        rowKey={(row) => row.id}
      />,
    );
    await user.click(screen.getByRole("button", { name: /Projects/ }));
    expect(bodyRowNames()).toEqual(["Kavya", "Rohan", "Asha"]);
  });
});

describe("DataTable selection", () => {
  it("select-all checks every row and reports the keys", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <DataTable
        aria-label="Members"
        columns={columns}
        data={members}
        rowKey={(row) => row.id}
        selectable
        getRowLabel={(row) => `Select ${row.name}`}
        onSelectionChange={onSelectionChange}
      />,
    );
    const selectAll = screen.getByRole("checkbox", {
      name: "Select all rows",
    }) as HTMLInputElement;
    expect(selectAll.indeterminate).toBe(false);

    await user.click(screen.getByRole("checkbox", { name: "Select Asha" }));
    expect(selectAll.indeterminate).toBe(true);
    expect(selectAll.checked).toBe(false);
    expect(onSelectionChange).toHaveBeenLastCalledWith(new Set(["m2"]));

    await user.click(selectAll);
    expect(selectAll.checked).toBe(true);
    expect(selectAll.indeterminate).toBe(false);
    for (const name of ["Kavya", "Asha", "Rohan"]) {
      expect(
        screen.getByRole("checkbox", { name: `Select ${name}` }),
      ).toBeChecked();
    }
    expect(onSelectionChange).toHaveBeenLastCalledWith(
      new Set(["m1", "m2", "m3"]),
    );

    await user.click(selectAll);
    expect(onSelectionChange).toHaveBeenLastCalledWith(new Set());
  });
});

describe("DataTable pagination and empty state", () => {
  it("windows rows by pageSize and navigates", async () => {
    const user = userEvent.setup();
    const many: Member[] = Array.from({ length: 7 }, (_, i) => ({
      id: `m${i}`,
      name: `Member ${i + 1}`,
      projects: i,
    }));
    render(
      <DataTable
        aria-label="Members"
        columns={columns}
        data={many}
        rowKey={(row) => row.id}
        pageSize={3}
      />,
    );
    expect(bodyRowNames()).toEqual(["Member 1", "Member 2", "Member 3"]);
    expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
    expect(screen.getByText("1–3 of 7")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(bodyRowNames()).toEqual(["Member 4", "Member 5", "Member 6"]);
    expect(screen.getByText("Page 2 of 3")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(bodyRowNames()).toEqual(["Member 7"]);
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  });

  it("shows the empty message when there is no data", () => {
    render(
      <DataTable
        aria-label="Members"
        columns={columns}
        data={[]}
        selectable
        emptyMessage="No members yet."
      />,
    );
    expect(screen.getByText("No members yet.")).toBeInTheDocument();
    expect(
      screen.getByRole("checkbox", { name: "Select all rows" }),
    ).toBeDisabled();
  });

  it("fires onRowClick for row clicks but not checkbox clicks", async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    render(
      <DataTable
        aria-label="Members"
        columns={columns}
        data={members}
        rowKey={(row) => row.id}
        selectable
        getRowLabel={(row) => `Select ${row.name}`}
        onRowClick={onRowClick}
      />,
    );
    await user.click(screen.getByRole("checkbox", { name: "Select Asha" }));
    expect(onRowClick).not.toHaveBeenCalled();
    await user.click(screen.getByText("Asha"));
    expect(onRowClick).toHaveBeenCalledWith(members[1], 1);
  });
});
