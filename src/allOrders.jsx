import React, { useState, useEffect } from "react";
import "./AllOrders.css";

export default function AllOrders() {
    const [orders, setOrders] = useState([]);
    const [errorMessage, setErrorMessage] = useState("");
    const [byPrice, setByPrice] = useState(true);
    const [asc, setAsc] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(-1);
    const [pageSize] = useState(10);

    const [newOrder, setNewOrder] = useState({
        username: "",
        ordertype: "",
        orderItems: []
    });

    // Fetch orders
    const fetchOrders = async () => {
        try {
            const params = new URLSearchParams({
                byprice: byPrice,
                asc: asc,
                pageNumber: currentPage,
                pageSize: pageSize
            });

            const res = await fetch(
                `http://localhost:5142/user/admin/allorders/?${params}`
            );
            if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
            const data = await res.json();

            setOrders(data.orders);
            setTotalPages(data.totalPages);
        } catch (error) {
            setErrorMessage(`Error fetching orders: ${error.message}`);
            console.error(error);
        }
    };

    useEffect(() => {
        fetchOrders();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [byPrice, asc, currentPage]);

    // Add order item
    const addOrderItem = () => {
        setNewOrder({
            ...newOrder,
            orderItems: [...newOrder.orderItems, { pizzaId: "", quantity: 0 }]
        });
    };

    // Handle new order field changes
    const handleNewOrderChange = (e) => {
        setNewOrder({ ...newOrder, [e.target.name]: e.target.value });
    };

    // Handle order item changes
    const handleOrderItemChange = (index, field, value) => {
        const updatedItems = [...newOrder.orderItems];
        updatedItems[index][field] = value;
        setNewOrder({ ...newOrder, orderItems: updatedItems });
    };

    // Add order
    const addOrder = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(
                "http://localhost:5142/user/admin/allorders/addorder/",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(newOrder)
                }
            );
            if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
            await res.json();
            fetchOrders();
            setNewOrder({ username: "", ordertype: "", orderItems: [] });
        } catch (error) {
            setErrorMessage(`Error adding order: ${error.message}`);
            console.error(error);
        }
    };

    return (
        <div className="allorders-container">
            <h2>All Orders</h2>

            <div className="sort-controls">
                Sort By:
                <div onClick={() => setByPrice(!byPrice)}>
                    {byPrice ? "Time" : "Total Price"}
                </div>
                <div onClick={() => setAsc(!asc)}>
                    {asc ? "Descending" : "Ascending"}
                </div>
            </div>

            {orders.map((order) => (
                <div key={order.id} className="order-item" style={{ display: "flex" }}>
                    <p>Order ID: {order.id} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</p>
                    <p>User Name: {order.userName} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</p>
                    <p>Total Price: {order.totalPrice} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</p>
                    <p>Type: {order.orderType} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</p>
                    <p>Time: {order.timeDate} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</p>
                </div>
            ))}

            <div>
                <button onClick={() => setCurrentPage((p) => p - 1)} disabled={currentPage === 1}>
                    Previous
                </button>
                <span> Page {currentPage} of {totalPages} </span>
                <button onClick={() => setCurrentPage((p) => p + 1)} disabled={currentPage === totalPages}>
                    Next
                </button>
            </div>

            <div id="addorder-form-container">
                <form onSubmit={addOrder}>
                    <div>
                        <label htmlFor="username">Username</label>
                        <input
                            type="text"
                            name="username"
                            value={newOrder.username}
                            onChange={handleNewOrderChange}
                            required
                        />
                    </div>

                    <div style={{ display: "flex", alignItems: "center", marginBottom: "10px" }}>
                        <span style={{ marginRight: "8px" }}>Add Order Item</span>
                        <button
                            type="button"
                            onClick={addOrderItem}
                            style={{
                                backgroundColor: "#28a745",
                                color: "white",
                                border: "none",
                                borderRadius: "50%",
                                width: "32px",
                                height: "32px",
                                fontSize: "24px",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                boxShadow: "0 2px 6px rgba(0,0,0,0.15)"
                            }}
                        >
                            +
                        </button>
                    </div>

                    {newOrder.orderItems.map((item, i) => (
                        <div key={i} style={{ display: "flex", marginBottom: "10px", gap: "20px" }}>
                            <span style={{ display: "flex", alignItems: "center", width: "20%", gap: "20px" }}>
                                <label>Pizza ID</label>
                                <input
                                    type="text"
                                    value={item.pizzaId}
                                    onChange={(e) => handleOrderItemChange(i, "pizzaId", e.target.value)}
                                    required
                                />
                            </span>
                            <span style={{ display: "flex", alignItems: "center", width: "20%", gap: "20px" }}>
                                <label>Quantity</label>
                                <input
                                    type="number"
                                    value={item.quantity}
                                    onChange={(e) => handleOrderItemChange(i, "quantity", e.target.value)}
                                    required
                                />
                            </span>
                        </div>
                    ))}

                    <div>
                        <label htmlFor="ordertype">Order Type</label>
                        <input
                            type="text"
                            name="ordertype"
                            value={newOrder.ordertype}
                            onChange={handleNewOrderChange}
                            required
                        />
                    </div>

                    <button type="submit">Add Order</button>
                </form>
            </div>

            {errorMessage && <div className="error-message">{errorMessage}</div>}
        </div>
    );
}