import React from 'react';
import { DataTable, DataTableColumn, BulkAction, RowAction } from './components/data-table';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import { Trash, Archive, Mail, UserCheck, Eye, PencilSimple, ClipboardText, Phone } from '@phosphor-icons/react';

// Sample data interface
interface Employee {
  id: number;
  name: string;
  email: string;
  department: string;
  position: string;
  salary: number;
  hireDate: string;
  status: string;
  isActive: boolean;
  performance: number;
  completionRate: number;
  website: string;
  phone: string;
  overallRating: number;
  projectStatus: string;
}

// Sample data
const sampleData: Employee[] = [
  {
    id: 1,
    name: "Sarah Johnson",
    email: "sarah.johnson@company.com",
    department: "Engineering",
    position: "Senior Software Engineer",
    salary: 125000,
    hireDate: "2022-03-15",
    status: "Active",
    isActive: true,
    performance: 4.8,
    completionRate: 0.95,
    website: "https://sarahjohnson.dev",
    phone: "5551234567",
    overallRating: 4.9,
    projectStatus: "On Track"
  },
  {
    id: 2,
    name: "Michael Chen",
    email: "michael.chen@company.com",
    department: "Product",
    position: "Product Manager",
    salary: 135000,
    hireDate: "2021-07-20",
    status: "Active",
    isActive: true,
    performance: 4.5,
    completionRate: 0.88,
    website: "https://michaelchen.io",
    phone: "5559876543",
    overallRating: 4.7,
    projectStatus: "At Risk"
  },
  {
    id: 3,
    name: "Emily Rodriguez",
    email: "emily.rodriguez@company.com",
    department: "Design",
    position: "Senior UX Designer",
    salary: 105000,
    hireDate: "2022-01-10",
    status: "Active",
    isActive: true,
    performance: 4.9,
    completionRate: 0.92,
    website: "https://emilyrodriguez.design",
    phone: "5555551234",
    overallRating: 4.8,
    projectStatus: "Completed"
  },
  {
    id: 4,
    name: "David Kim",
    email: "david.kim@company.com",
    department: "Engineering",
    position: "Tech Lead",
    salary: 155000,
    hireDate: "2020-11-05",
    status: "Active",
    isActive: true,
    performance: 4.7,
    completionRate: 0.97,
    website: "https://davidkim.tech",
    phone: "5554567890",
    overallRating: 4.9,
    projectStatus: "On Track"
  },
  {
    id: 5,
    name: "Jessica Williams",
    email: "jessica.williams@company.com",
    department: "Marketing",
    position: "Marketing Director",
    salary: 145000,
    hireDate: "2021-04-12",
    status: "Active",
    isActive: true,
    performance: 4.6,
    completionRate: 0.85,
    website: "https://jessicawilliams.marketing",
    phone: "5557890123",
    overallRating: 4.5,
    projectStatus: "Behind"
  },
  {
    id: 6,
    name: "Robert Anderson",
    email: "robert.anderson@company.com",
    department: "Sales",
    position: "Sales Manager",
    salary: 120000,
    hireDate: "2022-08-30",
    status: "On Leave",
    isActive: false,
    performance: 4.2,
    completionRate: 0.78,
    website: "https://robertanderson.sales",
    phone: "5551237890",
    overallRating: 4.1,
    projectStatus: "Paused"
  },
  {
    id: 7,
    name: "Lisa Thompson",
    email: "lisa.thompson@company.com",
    department: "HR",
    position: "HR Manager",
    salary: 95000,
    hireDate: "2023-02-14",
    status: "Active",
    isActive: true,
    performance: 4.4,
    completionRate: 0.90,
    website: "https://lisathompson.hr",
    phone: "5556789012",
    overallRating: 4.3,
    projectStatus: "On Track"
  },
  {
    id: 8,
    name: "James Wilson",
    email: "james.wilson@company.com",
    department: "Engineering",
    position: "Frontend Developer",
    salary: 95000,
    hireDate: "2023-06-01",
    status: "Active",
    isActive: true,
    performance: 4.3,
    completionRate: 0.83,
    website: "https://jameswilson.dev",
    phone: "5553456789",
    overallRating: 4.2,
    projectStatus: "On Track"
  },
  {
    id: 9,
    name: "Maria Garcia",
    email: "maria.garcia@company.com",
    department: "Finance",
    position: "Financial Analyst",
    salary: 80000,
    hireDate: "2022-12-05",
    status: "Active",
    isActive: true,
    performance: 4.1,
    completionRate: 0.89,
    website: "https://mariagarcia.finance",
    phone: "5558901234",
    overallRating: 4.0,
    projectStatus: "Completed"
  },
  {
    id: 10,
    name: "Alex Turner",
    email: "alex.turner@company.com",
    department: "Engineering",
    position: "DevOps Engineer",
    salary: 115000,
    hireDate: "2021-09-18",
    status: "Active",
    isActive: true,
    performance: 4.5,
    completionRate: 0.94,
    website: "https://alexturner.devops",
    phone: "5559012345",
    overallRating: 4.6,
    projectStatus: "On Track"
  },
  {
    id: 11,
    name: "Sophie Davis",
    email: "sophie.davis@company.com",
    department: "Product",
    position: "Product Designer",
    salary: 100000,
    hireDate: "2023-03-22",
    status: "Active",
    isActive: true,
    performance: 4.7,
    completionRate: 0.91,
    website: "https://sophiedavis.design",
    phone: "5552345678",
    overallRating: 4.8,
    projectStatus: "On Track"
  },
  {
    id: 12,
    name: "Ryan Miller",
    email: "ryan.miller@company.com",
    department: "Sales",
    position: "Account Executive",
    salary: 85000,
    hireDate: "2022-10-10",
    status: "Inactive",
    isActive: false,
    performance: 3.8,
    completionRate: 0.72,
    website: "https://ryanmiller.sales",
    phone: "5556780123",
    overallRating: 3.7,
    projectStatus: "Behind"
  }
];

// Define columns with different data types and formatting
const columns: DataTableColumn<Employee>[] = [
  {
    id: "id",
    header: "ID",
    accessorKey: "id",
    dataType: "number",
    size: 80,
  },
  {
    id: "name",
    header: "Full Name",
    accessorKey: "name",
    dataType: "text",
    size: 200,
  },
  {
    id: "email",
    header: "Email Address",
    accessorKey: "email",
    dataType: "email",
    size: 250,
    cell: ({ getValue }) => {
      const value = getValue() as string;
      return (
        <a 
          href={`mailto:${value}`} 
          className="text-blue-600 hover:text-blue-800 hover:underline"
        >
          {value}
        </a>
      );
    }
  },
  {
    id: "phone",
    header: "Phone",
    accessorKey: "phone",
    dataType: "phone",
    size: 140,
    cell: ({ getValue }) => {
      const value = getValue() as string;
      const formatted = value.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
      return (
        <a 
          href={`tel:${value}`} 
          className="text-blue-600 hover:text-blue-800 hover:underline"
        >
          {formatted}
        </a>
      );
    }
  },
  {
    id: "website",
    header: "Website",
    accessorKey: "website",
    dataType: "url",
    size: 180,
    cell: ({ getValue }) => {
      const value = getValue() as string;
      const domain = value.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
      return (
        <a 
          href={value} 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1"
        >
          {domain}
          <span className="text-xs">↗</span>
        </a>
      );
    }
  },
  {
    id: "department",
    header: "Department",
    accessorKey: "department",
    dataType: "text",
    size: 130,
  },
  {
    id: "position",
    header: "Position",
    accessorKey: "position",
    dataType: "text",
    size: 200,
  },
  {
    id: "salary",
    header: "Salary",
    accessorKey: "salary",
    dataType: "currency",
    size: 120,
  },
  {
    id: "completionRate",
    header: "Task Completion",
    accessorKey: "completionRate",
    dataType: "percentage",
    size: 140,
    cell: ({ getValue }) => {
      const value = getValue() as number;
      const percentage = (value * 100).toFixed(1);
      const colorClass = value >= 0.9 ? 'text-green-600' : value >= 0.8 ? 'text-yellow-600' : 'text-red-600';
      return (
        <div className="flex items-center gap-2">
          <div className="w-16 bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full ${value >= 0.9 ? 'bg-green-500' : value >= 0.8 ? 'bg-yellow-500' : 'bg-red-500'}`}
              style={{ width: `${value * 100}%` }}
            />
          </div>
          <span className={`text-sm font-medium ${colorClass}`}>
            {percentage}%
          </span>
        </div>
      );
    }
  },
  {
    id: "hireDate",
    header: "Hire Date",
    accessorKey: "hireDate",
    dataType: "date",
    size: 130,
    cell: ({ getValue }) => {
      const value = getValue() as string;
      const date = new Date(value);
      return (
        <div className="text-sm">
          {date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          })}
        </div>
      );
    }
  },
  {
    id: "status",
    header: "Status",
    accessorKey: "status",
    dataType: "text",
    size: 100,
    cell: ({ getValue }) => {
      const value = getValue() as string;
      const colors = {
        'Active': 'bg-green-100 text-green-800',
        'On Leave': 'bg-yellow-100 text-yellow-800',
        'Inactive': 'bg-red-100 text-red-800'
      };
      const colorClass = colors[value as keyof typeof colors] || 'bg-gray-100 text-gray-800';
      return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass}`}>
          {value}
        </span>
      );
    }
  },
  {
    id: "projectStatus",
    header: "Project Status",
    accessorKey: "projectStatus",
    dataType: "custom",
    size: 130,
    cell: ({ getValue }) => {
      const value = getValue() as string;
      const statusConfig = {
        'On Track': { color: 'bg-green-100 text-green-800', icon: '✓' },
        'At Risk': { color: 'bg-yellow-100 text-yellow-800', icon: '⚠' },
        'Behind': { color: 'bg-red-100 text-red-800', icon: '⚠' },
        'Completed': { color: 'bg-blue-100 text-blue-800', icon: '✓' },
        'Paused': { color: 'bg-gray-100 text-gray-800', icon: '⏸' }
      };
      const config = statusConfig[value as keyof typeof statusConfig] || statusConfig['On Track'];
      return (
        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
          <span>{config.icon}</span>
          {value}
        </span>
      );
    }
  },
  {
    id: "isActive",
    header: "Active",
    accessorKey: "isActive",
    dataType: "boolean",
    size: 80,
  },
  {
    id: "performance",
    header: "Performance Rating",
    accessorKey: "performance",
    dataType: "rating",
    size: 160,
    cell: ({ getValue }) => {
      const value = getValue() as number;
      return (
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{value}/5.0</span>
          <div className="flex">
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                className={`text-sm ${
                  star <= value ? 'text-yellow-400' : 'text-gray-300'
                }`}
              >
                ★
              </span>
            ))}
          </div>
        </div>
      );
    }
  },
  {
    id: "overallRating",
    header: "Overall Rating",
    accessorKey: "overallRating",
    dataType: "rating",
    size: 140,
    cell: ({ getValue }) => {
      const value = getValue() as number;
      const percentage = (value / 5) * 100;
      const colorClass = value >= 4.5 ? 'text-green-600' : value >= 4.0 ? 'text-yellow-600' : 'text-red-600';
      return (
        <div className="flex items-center gap-2">
          <div className="w-12 bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full ${value >= 4.5 ? 'bg-green-500' : value >= 4.0 ? 'bg-yellow-500' : 'bg-red-500'}`}
              style={{ width: `${percentage}%` }}
            />
          </div>
          <span className={`text-sm font-medium ${colorClass}`}>
            {value.toFixed(1)}
          </span>
        </div>
      );
    }
  },
];

// Define bulk actions for the employee table
const bulkActions: BulkAction<Employee>[] = [
  {
    id: 'activate',
    label: 'Activate',
    icon: UserCheck,
    variant: 'default',
    disabled: (selectedRows) => selectedRows.every(row => row.isActive),
    action: async (selectedRows, onComplete) => {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In a real app, you would update the data through your state management
      console.log('Activating employees:', selectedRows.map(r => r.name));
      
      onComplete?.();
    }
  },
  {
    id: 'deactivate',
    label: 'Deactivate',
    icon: Archive,
    variant: 'secondary',
    disabled: (selectedRows) => selectedRows.every(row => !row.isActive),
    action: async (selectedRows, onComplete) => {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('Deactivating employees:', selectedRows.map(r => r.name));
      
      onComplete?.();
    }
  },
  {
    id: 'send-email',
    label: 'Send Email',
    icon: Mail,
    variant: 'outline',
    action: async (selectedRows, onComplete) => {
      // Simulate email sending
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const emails = selectedRows.map(r => r.email);
      console.log('Sending emails to:', emails);
      
      onComplete?.();
    }
  },
  {
    id: 'delete',
    label: 'Delete',
    icon: Trash,
    variant: 'destructive',
    action: async (selectedRows, onComplete) => {
      // Show confirmation and simulate deletion
      if (selectedRows.length > 0) {
        const confirmed = window.confirm(
          `Are you sure you want to delete ${selectedRows.length} employee${selectedRows.length > 1 ? 's' : ''}?`
        );
        
        if (confirmed) {
          // Simulate API call
          await new Promise(resolve => setTimeout(resolve, 1200));
          
          console.log('Deleting employees:', selectedRows.map(r => r.name));
          
          onComplete?.();
        }
      }
    }
  }
];

// Define row actions for individual employee operations
const rowActions: RowAction<Employee>[] = [
  {
    id: 'view',
    label: 'View Details',
    icon: Eye,
    variant: 'outline',
    action: async (employee, onComplete) => {
      // Simulate viewing employee details
      await new Promise(resolve => setTimeout(resolve, 500));
      
      toast.success(`Viewing details for ${employee.name}`);
      console.log('View employee:', employee);
      
      onComplete?.();
    }
  },
  {
    id: 'edit',
    label: 'Edit Employee',
    icon: PencilSimple,
    variant: 'default',
    action: async (employee, onComplete) => {
      // Simulate edit action
      await new Promise(resolve => setTimeout(resolve, 700));
      
      toast.success(`Edit form opened for ${employee.name}`);
      console.log('Edit employee:', employee);
      
      onComplete?.();
    }
  },
  {
    id: 'contact',
    label: 'Contact',
    icon: Phone,
    variant: 'secondary',
    disabled: (employee) => !employee.isActive,
    action: async (employee, onComplete) => {
      // Simulate contact action
      await new Promise(resolve => setTimeout(resolve, 600));
      
      toast.success(`Contact initiated with ${employee.name}`);
      console.log('Contact employee:', employee);
      
      onComplete?.();
    }
  },
  {
    id: 'copy-email',
    label: 'Copy Email',
    icon: ClipboardText,
    variant: 'ghost',
    action: async (employee, onComplete) => {
      // Copy email to clipboard
      try {
        await navigator.clipboard.writeText(employee.email);
        toast.success(`Email copied: ${employee.email}`);
      } catch (error) {
        toast.error('Failed to copy email');
      }
      
      onComplete?.();
    }
  },
  {
    id: 'send-email',
    label: 'Send Email',
    icon: Mail,
    variant: 'outline',
    disabled: (employee) => !employee.isActive,
    action: async (employee, onComplete) => {
      // Simulate email sending
      await new Promise(resolve => setTimeout(resolve, 800));
      
      toast.success(`Email sent to ${employee.name}`);
      console.log('Send email to:', employee.email);
      
      onComplete?.();
    }
  },
  {
    id: 'toggle-status',
    label: 'Toggle Status',
    icon: UserCheck,
    variant: 'secondary',
    action: async (employee, onComplete) => {
      // Simulate status toggle
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const action = employee.isActive ? 'deactivated' : 'activated';
      toast.success(`${employee.name} has been ${action}`);
      console.log(`Toggle status for ${employee.name}:`, !employee.isActive);
      
      onComplete?.();
    }
  },
  {
    id: 'delete',
    label: 'Delete Employee',
    icon: Trash,
    variant: 'destructive',
    action: async (employee, onComplete) => {
      // Show confirmation
      const confirmed = window.confirm(
        `Are you sure you want to delete ${employee.name}? This action cannot be undone.`
      );
      
      if (confirmed) {
        // Simulate deletion
        await new Promise(resolve => setTimeout(resolve, 1200));
        
        toast.success(`${employee.name} has been deleted`);
        console.log('Delete employee:', employee);
      }
      
      onComplete?.();
    }
  }
];

function App() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight text-foreground mb-2">
            Advanced Data Table
          </h1>
          <p className="text-lg text-muted-foreground">
            Comprehensive table component with multiple data types (text, number, currency, percentage, rating, email, URL, phone), advanced filtering with intuitive date pickers, search, sorting, and export functionality
          </p>
        </div>

        <DataTable
          data={sampleData}
          columns={columns}
          tableId="employee-table"
          title="Employee Directory"
          enableGlobalSearch={true}
          enableFiltering={true}
          enableSorting={true}
          enableExport={true}
          enableColumnVisibility={true}
          enableColumnResizing={true}
          enablePagination={true}
          enableRowSelection={true}
          enableRowActions={true}
          enableRowContextMenu={true}
          bulkActions={bulkActions}
          rowActions={rowActions}
          defaultPageSize={10}
          pageSizeOptions={[5, 10, 20, 50, 100]}
          getRowId={(row) => row.id.toString()}
        />

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <div className="p-6 border rounded-lg">
            <h3 className="font-semibold mb-2">Rich Data Types</h3>
            <p className="text-sm text-muted-foreground">
              Support for text, numbers, currency, percentages, ratings, emails, URLs, phone numbers, dates, booleans, and custom formats with appropriate filtering.
            </p>
          </div>

          <div className="p-6 border rounded-lg">
            <h3 className="font-semibold mb-2">Enhanced Date Filtering</h3>
            <p className="text-sm text-muted-foreground">
              Click the filter icon on date columns to access advanced date filtering with intuitive calendar-based date pickers. Support for single dates, date ranges, before/after comparisons.
            </p>
          </div>

          <div className="p-6 border rounded-lg">
            <h3 className="font-semibold mb-2">Interactive Data</h3>
            <p className="text-sm text-muted-foreground">
              Clickable emails, phone numbers, and URLs that open in appropriate applications. Progress bars for percentages and visual ratings.
            </p>
          </div>

          <div className="p-6 border rounded-lg">
            <h3 className="font-semibold mb-2">Smart Formatting</h3>
            <p className="text-sm text-muted-foreground">
              Automatic formatting for currency, percentages, phone numbers, and dates. Custom formatters and visual indicators for better data representation.
            </p>
          </div>
          
          <div className="p-6 border rounded-lg">
            <h3 className="font-semibold mb-2">Search & Filter</h3>
            <p className="text-sm text-muted-foreground">
              Use the global search to find data across all columns, or apply specific filters to individual columns with advanced operators.
            </p>
          </div>
          
          <div className="p-6 border rounded-lg">
            <h3 className="font-semibold mb-2">Row Context Menu</h3>
            <p className="text-sm text-muted-foreground">
              Right-click on any row to access the same contextual actions through a convenient context menu interface.
            </p>
          </div>

          <div className="p-6 border rounded-lg">
            <h3 className="font-semibold mb-2">Individual Row Actions</h3>
            <p className="text-sm text-muted-foreground">
              Access contextual actions for each row via the action menu button or right-click context menu. View, edit, contact, or delete individual records with loading feedback.
            </p>
          </div>

          <div className="p-6 border rounded-lg">
            <h3 className="font-semibold mb-2">Bulk Row Actions</h3>
            <p className="text-sm text-muted-foreground">
              Select multiple rows to perform bulk operations like activation, email sending, or deletion with progress indicators.
            </p>
          </div>
          
          <div className="p-6 border rounded-lg">
            <h3 className="font-semibold mb-2">Export Options</h3>
            <p className="text-sm text-muted-foreground">
              Export your filtered data to CSV, Excel, or PDF formats. Use advanced export options for custom configurations.
            </p>
          </div>
          
          <div className="p-6 border rounded-lg">
            <h3 className="font-semibold mb-2">Column Management</h3>
            <p className="text-sm text-muted-foreground">
              Show/hide columns, resize them by dragging borders, and sort by clicking column headers. Settings persist across sessions.
            </p>
          </div>

          <div className="p-6 border rounded-lg">
            <h3 className="font-semibold mb-2">Pagination</h3>
            <p className="text-sm text-muted-foreground">
              Navigate large datasets efficiently with customizable page sizes and intuitive pagination controls.
            </p>
          </div>

          <div className="p-6 border rounded-lg">
            <h3 className="font-semibold mb-2">Smart Persistence</h3>
            <p className="text-sm text-muted-foreground">
              All table settings including filters, column visibility, sizing, and selections are automatically saved and restored.
            </p>
          </div>

          <div className="p-6 border rounded-lg">
            <h3 className="font-semibold mb-2">Keyboard Shortcuts</h3>
            <p className="text-sm text-muted-foreground">
              Use keyboard shortcuts for quick actions: Ctrl+K for help, Ctrl+/ for search, Ctrl+A to select all, and number keys for bulk/row actions.
            </p>
          </div>

          <div className="p-6 border rounded-lg">
            <h3 className="font-semibold mb-2">Responsive Design</h3>
            <p className="text-sm text-muted-foreground">
              Optimized for all screen sizes with horizontal scrolling, touch-friendly controls, and mobile-first interactions.
            </p>
          </div>
        </div>
      </div>
      
      <Toaster />
    </div>
  );
}

export default App;