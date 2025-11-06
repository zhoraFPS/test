"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";

interface Order {
  id: number;
  orderNumber: string;
  date: string;
  status: string;
  statusLabel: string;
  statusColor: string;
  total: number;
  currency: string;
  items: Array<{
    id: number;
    name: string;
    sku: string;
    qty: number;
    price: number;
    rowTotal?: number;
  }>;
  tracking?: {
    number: string;
    carrier: string;
  } | null;
  shippingAddress?: any;
  billingAddress?: any;
}

export default function OrdersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [totalOrders, setTotalOrders] = useState(0);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated") {
      loadOrders();
    }
  }, [status, router]);

  const loadOrders = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/shop/orders");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Fehler beim Laden der Bestellungen");
      }

      setOrders(data.orders || []);
      setTotalOrders(data.total || 0);
    } catch (err) {
      console.error("Error loading orders:", err);
      setError(err instanceof Error ? err.message : "Unbekannter Fehler");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Rücksendung beantragen - Weiterleitung zum Rücksendeformular
   */
  const handleReturnRequest = (order: Order) => {
    const user = session?.user;

    // Baue Query-Parameter für das Rücksendeformular
    const params = new URLSearchParams({
      orderNumber: order.orderNumber,
      orderId: order.id.toString(),
      orderDate: order.date,
      customerName: `${(user as any)?.firstName || ""} ${(user as any)?.lastName || ""}`.trim(),
      customerEmail: user?.email || "",
      // Füge alle Artikel als JSON hinzu
      items: JSON.stringify(order.items.map(item => ({
        name: item.name,
        sku: item.sku,
        qty: item.qty,
        price: item.price
      })))
    });

    // Weiterleitung zum Rücksendeformular
    const returnFormUrl = `https://selfservice.vfl-bochum.de/ruecksendeformular.html?${params.toString()}`;
    window.open(returnFormUrl, '_blank');
  };

  if (status === "loading" || loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Lade Bestellungen...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!session) return null;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Meine Bestellungen</h2>
            <p className="text-gray-600 mt-1">Übersicht deiner Shop-Bestellungen</p>
          </div>
          <a
            href={process.env.NEXT_PUBLIC_SHOP_URL || "https://vfl-shop.de"}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#002855] hover:bg-[#001a3a] text-white px-6 py-2 rounded-lg transition duration-200"
          >
            Zum Shop
          </a>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 mb-1">Gesamt</div>
            <div className="text-3xl font-bold text-gray-900">{totalOrders}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 mb-1">In Bearbeitung</div>
            <div className="text-3xl font-bold text-[#002855]">
              {orders.filter((o) => o.status === "processing").length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-600 mb-1">Abgeschlossen</div>
            <div className="text-3xl font-bold text-green-600">
              {orders.filter((o) => o.status === "complete").length}
            </div>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <svg
                className="w-5 h-5 text-red-600 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p className="text-red-800">{error}</p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && orders.length === 0 && (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="text-6xl mb-4">🛍️</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Noch keine Bestellungen
            </h3>
            <p className="text-gray-600 mb-4">
              Du hast noch nichts in unserem Shop bestellt.
            </p>
            <a
              href={process.env.NEXT_PUBLIC_SHOP_URL || "https://vfl-shop.de"}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block bg-[#002855] hover:bg-[#001a3a] text-white px-6 py-3 rounded-lg transition"
            >
              Jetzt shoppen
            </a>
          </div>
        )}

        {/* Orders List */}
        {orders.length > 0 && (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden"
              >
                <div className="p-6">
                  {/* Order Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Bestellung #{order.orderNumber}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {new Date(order.date).toLocaleDateString("de-DE", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${order.statusColor}`}
                    >
                      {order.statusLabel}
                    </span>
                  </div>

                  {/* Order Items */}
                  <div className="border-t border-b py-4 mb-4">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex justify-between items-center py-2">
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{item.name}</p>
                          <p className="text-sm text-gray-600">
                            Menge: {item.qty} × {item.price.toFixed(2)} {order.currency}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">
                            {(item.rowTotal || item.qty * item.price).toFixed(2)}{" "}
                            {order.currency}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Total & Tracking */}
                  <div className="flex justify-between items-center">
                    <div>
                      {order.tracking && (
                        <div className="text-sm">
                          <span className="text-gray-600">Sendungsnummer: </span>
                          <span className="font-medium text-gray-900">
                            {order.tracking.number}
                          </span>
                          <span className="text-gray-600 ml-2">
                            ({order.tracking.carrier})
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Gesamtsumme</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {order.total.toFixed(2)} {order.currency}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="bg-[#002855] hover:bg-[#001a3a] text-white px-4 py-2 rounded-lg transition text-sm"
                    >
                      Details anzeigen
                    </button>
                    {order.tracking && (
                      <a
                        href={`https://www.dhl.de/de/privatkunden/dhl-sendungsverfolgung.html?piececode=${order.tracking.number}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg transition text-sm"
                      >
                        Sendung verfolgen
                      </a>
                    )}
                    {/* Rücksendung nur bei abgeschlossenen Bestellungen */}
                    {(order.status === "complete" || order.status === "processing") && (
                      <button
                        onClick={() => handleReturnRequest(order)}
                        className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg transition text-sm flex items-center"
                      >
                        <svg
                          className="w-4 h-4 mr-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
                          />
                        </svg>
                        Rücksendung beantragen
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Bestellung #{selectedOrder.orderNumber}
              </h3>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${selectedOrder.statusColor}`}>
                {selectedOrder.statusLabel}
              </span>
            </div>

            {/* Items */}
            <div className="mb-6">
              <h4 className="font-semibold text-gray-900 mb-3">Bestellte Artikel</h4>
              <div className="space-y-2">
                {selectedOrder.items.map((item) => (
                  <div key={item.id} className="flex justify-between p-3 bg-gray-50 rounded">
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-gray-600">SKU: {item.sku}</p>
                      <p className="text-sm text-gray-600">Menge: {item.qty}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">
                        {(item.rowTotal || item.qty * item.price).toFixed(2)} {selectedOrder.currency}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Addresses */}
            {(selectedOrder.shippingAddress || selectedOrder.billingAddress) && (
              <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedOrder.shippingAddress && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Lieferadresse</h4>
                    <div className="text-sm text-gray-600">
                      <p>{selectedOrder.shippingAddress.name}</p>
                      <p>{selectedOrder.shippingAddress.street}</p>
                      <p>
                        {selectedOrder.shippingAddress.postcode} {selectedOrder.shippingAddress.city}
                      </p>
                      <p>{selectedOrder.shippingAddress.country}</p>
                    </div>
                  </div>
                )}
                {selectedOrder.billingAddress && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Rechnungsadresse</h4>
                    <div className="text-sm text-gray-600">
                      <p>{selectedOrder.billingAddress.name}</p>
                      <p>{selectedOrder.billingAddress.street}</p>
                      <p>
                        {selectedOrder.billingAddress.postcode} {selectedOrder.billingAddress.city}
                      </p>
                      <p>{selectedOrder.billingAddress.country}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Tracking */}
            {selectedOrder.tracking && (
              <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2">Sendungsverfolgung</h4>
                <p className="text-gray-700">
                  <span className="font-medium">{selectedOrder.tracking.carrier}:</span>{" "}
                  {selectedOrder.tracking.number}
                </p>
              </div>
            )}

            {/* Total */}
            <div className="border-t pt-4 mb-6">
              <div className="flex justify-between text-xl font-bold">
                <span>Gesamtsumme</span>
                <span>
                  {selectedOrder.total.toFixed(2)} {selectedOrder.currency}
                </span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="space-y-3">
              {(selectedOrder.status === "complete" || selectedOrder.status === "processing") && (
                <button
                  onClick={() => {
                    handleReturnRequest(selectedOrder);
                    setSelectedOrder(null);
                  }}
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-lg transition flex items-center justify-center"
                >
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
                    />
                  </svg>
                  Rücksendung beantragen
                </button>
              )}
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 rounded-lg transition"
              >
                Schließen
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}