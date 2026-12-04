import { useEffect, useMemo, useState } from 'react';

import AdminTable from '../components/AdminTable';
import { getOrders, updateOrder } from '../services/adminApi';

const ORDERS_PER_PAGE = 10;

const statuses = [
  'placed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

const statusStyles = {
  placed: 'border-sky-200 bg-sky-50 text-sky-800',
  processing: 'border-amber-200 bg-amber-50 text-amber-800',
  shipped: 'border-violet-200 bg-violet-50 text-violet-800',
  delivered: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  cancelled: 'border-red-200 bg-red-50 text-red-700',
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadOrders = async () => {
      try {
        setOrders(await getOrders());
        setError('');
      } catch {
        setError('Could not load orders.');
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return orders;

    return orders.filter((order) =>
      [
        order.orderNumber,
        order.id,
        order.userId,
      ].some((value) => String(value ?? '').toLowerCase().includes(query))
    );
  }, [orders, searchTerm]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredOrders.length / ORDERS_PER_PAGE)
  );

  const startIndex = (currentPage - 1)* ORDERS_PER_PAGE;
  const paginatedOrders = filteredOrders.slice(
    startIndex,
    startIndex + ORDERS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, totalPages));
  }, [totalPages]);

  const changeStatus = async (order, status) => {
    setUpdatingId(order.id);
    setError('');

    try {
      const updatedOrder = await updateOrder(order.id, { status });

      setOrders((current) =>
        current.map((item) =>
          String(item.id) === String(order.id)
            ? { ...item, ...updatedOrder }
            : item
        )
      );
    } catch {
      setError('Could not update order status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const columns = [
    {
      key: 'order',
      label: 'Order',
      render: (row) => row.orderNumber || row.id,
    },
    {
      key: 'customer',
      label: 'Customer',
      render: (row) => row.userId || '—',
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (row) =>
        row.createdAt
          ? new Date(row.createdAt).toLocaleDateString()
          : '—',
    },
    {
      key: 'totalPrice',
      label: 'Total',
      render: (row) => `₹${Number(row.totalPrice || 0).toFixed(2)}`,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => {
        const status = statuses.includes(row.status)
          ? row.status
          : 'placed';

        return (
          <select
            value={status}
            onChange={(event) => changeStatus(row, event.target.value)}
            disabled={String(updatingId) === String(row.id)}
            aria-label={`Update status for order ${row.orderNumber || row.id}`}
            className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm font-semibold capitalize outline-none transition focus:ring-2 focus:ring-emerald-700/20 disabled:cursor-wait disabled:opacity-60 ${
              statusStyles[status]
            }`}
          >
            {statuses.map((option) => (
              <option
                key={option}
                value={option}
                className="bg-white text-gray-800"
              >
                {option}
              </option>
            ))}
          </select>
        );
      },
    },
  ];

  return (
    <section className="text-[#173b32]">
      <h1 className="text-2xl font-extrabold">Orders</h1>
      <p className="mt-1 text-sm text-gray-600">
        View and update customer orders.
      </p>

      <label className="mt-5 block max-w-md">
        <span className="sr-only">Search orders</span>
        <input
          type="search"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search by order, customer, or status..."
          aria-label="Search orders"
          className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-[#173b32] shadow-sm outline-none placeholder:text-gray-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15"
        />
      </label>

      {loading && (
        <p className="mt-6 text-gray-600">Loading orders…</p>
      )}

      {error && (
        <p className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {!loading && !error && (
        <>
          <div className="mt-6">
            <AdminTable
              columns={columns}
              rows={paginatedOrders}
              emptyMessage={
                searchTerm.trim()
                  ? 'No orders match your search.'
                  : 'No orders yet.'
              }
            />
          </div>

          {filteredOrders.length > 0 && (
            <div className="mt-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
              <p className="text-sm text-gray-600">
                Showing {startIndex + 1}–
                {Math.min(startIndex + ORDERS_PER_PAGE, filteredOrders.length)}{' '}
                of {filteredOrders.length} orders
              </p>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) => Math.max(page  -1, 1))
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

export default Orders;