import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';

import AdminTable from '../components/AdminTable';

const USERS_URL = 'http://localhost:5000/users';
const CUSTOMERS_PER_PAGE = 10;

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadCustomers = async () => {
      try {
        const { data } = await axios.get(USERS_URL);

        if (isMounted) {
          
          setCustomers(data.filter((user) => user.role !== 'admin'));
          setError('');
        }
      } catch {
        if (isMounted) {
          setError('Could not load customers.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadCustomers();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredCustomers = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return customers;

    return customers.filter((customer) =>
      [customer.name, customer.email, customer.id, customer.role]
        .some((value) => String(value ?? '').toLowerCase().includes(query))
    );
  }, [customers, searchTerm]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCustomers.length / CUSTOMERS_PER_PAGE)
  );
  const startIndex = (currentPage - 1) * CUSTOMERS_PER_PAGE;
  const paginatedCustomers = filteredCustomers.slice(
    startIndex,
    startIndex + CUSTOMERS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, totalPages));
  }, [totalPages]);

  const toggleBlock = async (customer) => {
    const isBlocked = Boolean(customer.blocked);

    setUpdatingId(customer.id);
    setError('');

    try {
      const { data: updatedCustomer } = await axios.patch(
        `${USERS_URL}/${encodeURIComponent(customer.id)}`,
        { blocked: !isBlocked }
      );

      setCustomers((current) =>
        current.map((item) =>
          String(item.id) === String(customer.id)
            ? { ...item, ...updatedCustomer }
            : item
        )
      );
    } catch {
      setError(`Could not ${isBlocked ? 'unblock' : 'block'} this customer.`);
    } finally {
      setUpdatingId(null);
    }
  };

  const activeCount = customers.filter(
    (customer) => !customer.blocked
  ).length;
  const blockedCount = customers.filter(
    (customer) => Boolean(customer.blocked)
  ).length;

  const columns = [
    {
      key: 'name',
      label: 'Name',
      render: (customer) => customer.name || '—',
    },
    {
      key: 'email',
      label: 'Email',
      render: (customer) => customer.email || '—',
    },
    {
      key: 'role',
      label: 'Role',
      render: (customer) => customer.role || 'customer',
    },
    {
      key: 'id',
      label: 'User ID',
      render: (customer) => customer.id || '—',
    },
    {
      key: 'status',
      label: 'Account status',
      render: (customer) =>
        customer.blocked ? (
          <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
            Blocked
          </span>
        ) : (
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            Active
          </span>
        ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (customer) => {
        const isBlocked = Boolean(customer.blocked);
        const isUpdating = String(updatingId) === String(customer.id);

        return (
          <button
            type="button"
            onClick={() => toggleBlock(customer)}
            disabled={isUpdating}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition disabled:cursor-wait disabled:opacity-60 ${
              isBlocked
                ? 'bg-emerald-800 text-white hover:bg-emerald-700'
                : 'bg-red-600 text-white hover:bg-red-500'
            }`}
          >
            {isUpdating
              ? 'Saving…'
              : isBlocked
                ? 'Unblock'
                : 'Block'}
          </button>
        );
      },
    },
  ];

  return (
    <section className="text-[#173b32]">
      <h1 className="text-2xl font-extrabold">Customers</h1>
      <p className="mt-1 text-sm text-gray-600">
        Manage customer accounts and access.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          ['Total customers', customers.length],
          ['Active customers', activeCount],
          ['Blocked customers', blockedCount],
        ].map(([label, value]) => (
          <article
            key={label}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm font-medium text-gray-500">{label}</p>
            <p className="mt-3 text-3xl font-extrabold">{value}</p>
          </article>
        ))}
      </div>

      <label className="mt-6 block max-w-md">
        <span className="sr-only">Search customers</span>
        <input
          type="search"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search by name, email, ID, or role..."
          aria-label="Search customers"
          className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-[#173b32] shadow-sm outline-none placeholder:text-gray-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15"
        />
      </label>

      {error && (
        <p className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="mt-6 text-gray-600">Loading customers…</p>
      ) : (
        <>
          <div className="mt-6">
            <AdminTable
              columns={columns}
              rows={paginatedCustomers}
              emptyMessage={
                searchTerm.trim()
                  ? 'No customers match your search.'
                  : 'No customers found.'
              }
            />
          </div>

          {filteredCustomers.length > 0 && (
            <div className="mt-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
              <p className="text-sm text-gray-600">
                Showing {startIndex + 1}–
                {Math.min(
                  startIndex + CUSTOMERS_PER_PAGE,
                  filteredCustomers.length
                )}{' '}
                of {filteredCustomers.length} customers
              </p>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) => Math.max(page - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-[#173b32] hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>

                <span className="text-sm text-gray-600">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) => Math.min(page + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-[#173b32] hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default Customers;