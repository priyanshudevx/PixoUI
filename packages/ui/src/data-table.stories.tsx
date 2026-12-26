import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { DataTable, type DataTableColumn } from "./data-table";

interface Member {
  id: string;
  name: string;
  role: string;
  projects: number;
  status: "Active" | "Invited";
}

const members: Member[] = [
  {
    id: "m1",
    name: "Asha Verma",
    role: "Designer",
    projects: 8,
    status: "Active",
  },
  {
    id: "m2",
    name: "Rohan Mehta",
    role: "Engineer",
    projects: 12,
    status: "Active",
  },
  {
    id: "m3",
    name: "Kavya Nair",
    role: "Designer",
    projects: 5,
    status: "Invited",
  },
  {
    id: "m4",
    name: "Dev Patel",
    role: "Product",
    projects: 3,
    status: "Active",
  },
  {
    id: "m5",
    name: "Meera Joshi",
    role: "Engineer",
    projects: 9,
    status: "Active",
  },
  {
    id: "m6",
    name: "Arjun Rao",
    role: "Designer",
    projects: 7,
    status: "Invited",
  },
  {
    id: "m7",
    name: "Sara Khan",
    role: "Engineer",
    projects: 15,
    status: "Active",
  },
  {
    id: "m8",
    name: "Vikram Singh",
    role: "Product",
    projects: 4,
    status: "Active",
  },
];

const columns: DataTableColumn<Member>[] = [
  { key: "name", header: "Name", accessor: (row) => row.name, sortable: true },
  { key: "role", header: "Role", accessor: (row) => row.role, sortable: true },
  {
    key: "projects",
    header: "Projects",
    accessor: (row) => row.projects,
    sortable: true,
    align: "end",
    width: 120,
  },
  { key: "status", header: "Status", accessor: (row) => row.status },
];

const meta = {
  title: "Core/DataTable",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Sortable: Story = {
  render: () => (
    <div className="max-w-2xl">
      <DataTable
        caption="Team members"
        columns={columns}
        data={members}
        rowKey={(row) => row.id}
        defaultSort={{ key: "name", direction: "asc" }}
      />
    </div>
  ),
};

export const SelectableWithPagination: Story = {
  render: function SelectableStory() {
    const [selected, setSelected] = useState<Set<string | number>>(new Set());
    return (
      <div className="flex max-w-2xl flex-col gap-2">
        <DataTable
          aria-label="Team members"
          columns={columns}
          data={members}
          rowKey={(row) => row.id}
          selectable
          selectedKeys={selected}
          onSelectionChange={setSelected}
          getRowLabel={(row) => `Select ${row.name}`}
          pageSize={3}
        />
        <p className="text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-muted)]">
          {selected.size} selected across all pages
        </p>
      </div>
    );
  },
};

export const CompactSticky: Story = {
  render: () => (
    <div className="max-w-2xl">
      <DataTable
        aria-label="Team members, compact"
        columns={columns}
        data={[...members, ...members.map((m) => ({ ...m, id: `${m.id}-b` }))]}
        rowKey={(row) => row.id}
        density="compact"
        maxHeight={220}
      />
    </div>
  ),
};

export const Empty: Story = {
  render: () => (
    <div className="max-w-2xl">
      <DataTable
        aria-label="Team members"
        columns={columns}
        data={[]}
        selectable
        emptyMessage="No members yet. Invite someone to get started."
      />
    </div>
  ),
};
