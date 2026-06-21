import { useState } from "react";
import { transactions } from "../../constant/mockdata";
import { Search, Filter, TrendingUp, TrendingDown, Download } from "lucide-react";
import AdminLayout from "../../Layouts/AdminLayout";

export default function TransactionsManagement() {
  const [txList, setTxList] = useState(transactions);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterCurrency, setFilterCurrency] = useState("all");

  const filteredTransactions = txList.filter((tx) => {
    const matchesSearch =
      tx.desc.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.hash.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "all" || tx.type === filterType;
    const matchesStatus = filterStatus === "all" || tx.status === filterStatus;
    const matchesCurrency =
      filterCurrency === "all" || tx.currency === filterCurrency;
    return matchesSearch && matchesType && matchesStatus && matchesCurrency;
  });

  const getStatusBadge = (status) => {
    const colors = {
      confirmed: "bg-success-bg text-success",
      pending: "bg-warn-bg text-warn",
      failed: "bg-danger-bg text-danger",
    };
    return colors[status] || colors.pending;
  };

  const getTypeBadge = (type) => {
    const colors = {
      deposit: "bg-info-bg text-info",
      refund: "bg-danger-bg text-danger",
      payment: "bg-success-bg text-success",
    };
    return colors[type] || colors.payment;
  };

  const stats = {
    totalValue: txList.reduce(
      (sum, tx) => sum + (tx.type !== "refund" ? tx.usd : -tx.usd),
      0
    ),
    totalCount: txList.length,
    successCount: txList.filter((tx) => tx.status === "confirmed").length,
    failedCount: txList.filter((tx) => tx.status === "failed").length,
  };

  return (
    <AdminLayout>
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-text-primary">
            Transactions
          </h1>
          <p className="text-sm text-text-tertiary mt-1">
            Monitor all blockchain payments and transfers
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <div className="bg-surface rounded-lg border border-gray-200 p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-xs font-semibold text-text-tertiary uppercase tracking-wide">
                  Total Value
                </p>
                <p className="text-2xl font-serif font-bold text-text-primary mt-2">
                  ${stats.totalValue.toLocaleString()}
                </p>
              </div>
              <div className="w-10 h-10 bg-info-bg rounded-lg flex items-center justify-center">
                <TrendingUp size={18} className="text-info" />
              </div>
            </div>
            <p className="text-xs text-text-tertiary">All transactions</p>
          </div>

          <div className="bg-surface rounded-lg border border-gray-200 p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-xs font-semibold text-text-tertiary uppercase tracking-wide">
                  Total Transactions
                </p>
                <p className="text-2xl font-serif font-bold text-text-primary mt-2">
                  {stats.totalCount}
                </p>
              </div>
              <div className="w-10 h-10 bg-brand-light rounded-lg flex items-center justify-center">
                <Filter size={18} className="text-brand" />
              </div>
            </div>
            <p className="text-xs text-text-tertiary">This month</p>
          </div>

          <div className="bg-surface rounded-lg border border-gray-200 p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-xs font-semibold text-text-tertiary uppercase tracking-wide">
                  Successful
                </p>
                <p className="text-2xl font-serif font-bold text-success mt-2">
                  {stats.successCount}
                </p>
              </div>
              <div className="w-10 h-10 bg-success-bg rounded-lg flex items-center justify-center">
                <TrendingUp size={18} className="text-success" />
              </div>
            </div>
            <p className="text-xs text-text-tertiary">Confirmed</p>
          </div>

          <div className="bg-surface rounded-lg border border-gray-200 p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-xs font-semibold text-text-tertiary uppercase tracking-wide">
                  Failed
                </p>
                <p className="text-2xl font-serif font-bold text-danger mt-2">
                  {stats.failedCount}
                </p>
              </div>
              <div className="w-10 h-10 bg-danger-bg rounded-lg flex items-center justify-center">
                <TrendingDown size={18} className="text-danger" />
              </div>
            </div>
            <p className="text-xs text-text-tertiary">Rejected</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-surface rounded-lg border border-gray-200 p-4 mb-6">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex-1 min-w-xs relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-tertiary"
              />
              <input
                type="text"
                placeholder="Search by hash or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-brand"
              />
            </div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm bg-surface focus:outline-none focus:border-brand"
            >
              <option value="all">All Types</option>
              <option value="deposit">Deposit</option>
              <option value="payment">Payment</option>
              <option value="refund">Refund</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm bg-surface focus:outline-none focus:border-brand"
            >
              <option value="all">All Status</option>
              <option value="confirmed">Confirmed</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>
            <select
              value={filterCurrency}
              onChange={(e) => setFilterCurrency(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm bg-surface focus:outline-none focus:border-brand"
            >
              <option value="all">All Currency</option>
              <option value="ETH">ETH</option>
              <option value="USDT">USDT</option>
            </select>
            <button className="px-4 py-2 bg-brand-light hover:bg-brand-light/80 text-brand rounded-lg text-sm font-medium transition flex items-center gap-2">
              <Download size={16} />
              Export
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-surface rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface-2 border-b border-gray-200">
                <tr>
                  <th className="text-left px-6 py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">
                    Description
                  </th>
                  <th className="text-left px-6 py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">
                    Hash / ID
                  </th>
                  <th className="text-center px-6 py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">
                    Type
                  </th>
                  <th className="text-right px-6 py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">
                    Amount
                  </th>
                  <th className="text-right px-6 py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">
                    USD Value
                  </th>
                  <th className="text-center px-6 py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">
                    Status
                  </th>
                  <th className="text-left px-6 py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">
                    Network
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((tx) => (
                  <tr
                    key={tx.id}
                    className="border-b border-gray-200 hover:bg-surface-2 transition"
                  >
                    <td className="px-6 py-4">
                      <div className="font-medium text-text-primary">
                        {tx.desc}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-mono text-xs text-text-tertiary bg-surface-2 px-2 py-1 rounded">
                        {tx.hash}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getTypeBadge(
                          tx.type
                        )}`}
                      >
                        {tx.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-mono text-sm font-semibold">
                      <span
                        className={
                          tx.type === "refund"
                            ? "text-danger"
                            : "text-text-primary"
                        }
                      >
                        {tx.type === "refund" ? "-" : "+"}
                        {tx.currency === "ETH"
                          ? `${tx.amount} ETH`
                          : `${tx.amount} USDT`}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span
                        className={`font-serif font-semibold ${
                          tx.type === "refund"
                            ? "text-danger"
                            : "text-text-primary"
                        }`}
                      >
                        {tx.type === "refund" ? "-" : "+"}$
                        {tx.usd.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(
                          tx.status
                        )}`}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-text-secondary">
                      {tx.network}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {filteredTransactions.length === 0 && (
          <div className="text-center py-12">
            <p className="text-text-tertiary">No transactions found</p>
          </div>
        )}
        </div>
      </div>
    </AdminLayout>
  );
}
