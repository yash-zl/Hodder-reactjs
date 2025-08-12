// // import React from 'react';
// // import { Console } from 'console';
// import { useEffect, useState } from 'react';
// import { Routes, Route, Link, data } from 'react-router-dom';
// // import Orders from './pages/o rders';

// export default function Orders() {
//     const [orders, setOrders] = useState([]);
//     const [newOrder, setNewOrder] = useState('');
//     const [currentPage, setCurrentPage] = useState(1);

//     var getTotalPages = () => {
//         return fetch('http://localhost:5186/graphql/', {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify({
//                 query: `
//                 query{
//                     ordersTotalPages(pageSize: 10)}`
//             })
//         })
//             .then((res) => res.json())
//             .then((data) => setTotalPages(data.data.ordersTotalPages))
//             .catch((err) => console.error(err));
//     }
//     const [totalPages, setTotalPages] = useState(getTotalPages());

//     // console.log(getTotalPages());
//     // Fetch orders (GET request)
//     var fetchOrders = () => {
//         return fetch('http://localhost:5186/graphql/', {
//             method: 'POST',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify({
//                 query: `
//                     query {
//                         orders(pageSize: 10, pageNumber: 1, asc: true){
//                         id
//                         userName
//                         orderType
//                         totalPrice
//                         orderItems{
//                             pizzaId
//                             quantity
//                         }

//                         }
//                     }
//                     `
//             })
//         })

//             .then((res) => res.json())
//             .then((data) => setOrders(data.data.orders))
//             .catch((err) => console.error(err))
//     };

//     fetchOrders();

//     // Handle POST request
//     // const addOrder = () => {
//     //     fetch('https://jsonplaceholder.typicode.com/posts', {
//     //         method: 'POST',
//     //         headers: { 'Content-Type': 'application/json' },
//     //         body: JSON.stringify({
//     //             title: newOrder,
//     //             body: 'This is a new book',
//     //             userId: 1
//     //         })
//     //     })
//     //         .then((res) => res.json())
//     //         .then((data) => {
//     //             setOrders((prev) => [data, ...prev]);
//     //             setNewOrder('');
//     //         })
//     //         .catch((err) => console.error(err));
//     // };
//     return (
//         <div>
//             {/* <nav style={{ marginBottom: '20px' }}>
//                 <Link to="/" style={{ marginRight: '10px' }}>Home</Link>
//                 <Link to="/orders">Orders</Link>
//             </nav> */}
//             {
//                 orders.map(o => <div key={o.id} className="Row">
//                     {o.userName}
//                 </div>)
//             }

//         </div>
//     );
// }
import { useEffect, useState } from 'react';

export default function Orders() {
    const [orders, setOrders] = useState([]);
    const [newOrder, setNewOrder] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [asc, setAsc] = useState(true);
    const [byPrice, setByPrice] = useState(true);
    const [username, setUsername] = useState("");
    const [orderType, setOrderType] = useState("");
    const [totalPrice, setTotalPrice] = useState(0);

    // Fetch total pages
    const getTotalPages = () => {
        fetch('http://localhost:5186/graphql/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                query: `
                query {
                    ordersTotalPages(pageSize: 10)
                }`
            })
        })
            .then((res) => res.json())
            .then((data) => setTotalPages(data.data.ordersTotalPages))
            .catch((err) => console.error(err));
    };

    // Fetch orders for a specific page
    const fetchOrders = (pageNumber) => {
        fetch('http://localhost:5186/graphql/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                query: `
                    query {
                        orders(pageSize: 10, pageNumber: ${pageNumber}, asc: ${asc}, byprice: ${byPrice}) {
                            id
                            userName
                            orderType
                            totalPrice
                            timeDate
                            orderItems {
                                pizzaId
                                quantity
                            }
                        }
                    }
                `
            })
        })
            .then((res) => res.json())
            .then((data) => setOrders(data.data.orders))
            .catch((err) => console.error(err));
    };

    // Add new order
    const addOrder = (e) => {
        e.preventDefault();
        fetch('http://localhost:5186/graphql/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                query: `
                    mutation {
                        createOrder(input: {
                            userName: "${username}",
                            orderType: "${orderType}",
                            totalPrice: ${totalPrice},
                            orderItems: [
                                { pizzaId: 123, quantity: 1 }
                            ]
                        }) {
                            id
                            userName
                        }
                    }
                `
            })
        })
            .then((res) => res.json())
            .then(() => {
                setNewOrder('');
                fetchOrders(currentPage);
                getTotalPages();
            })
            .catch((err) => console.error(err));
    };

    // Initial load
    useEffect(() => {
        getTotalPages();
        fetchOrders(currentPage);
    }, [currentPage]);

    // var [asc, setAsc] = new useState()

    var toggleSortOrder = () => {
        setAsc(!asc);
        fetchOrders(currentPage);
    }

    var toggleSortByPrice = () => {
        setByPrice(!byPrice);
        fetchOrders(currentPage);
    }

    return (
        <div style={styles.container}>
            <h1 style={styles.heading}>📦 Orders</h1>

            <div style={{ marginBottom: "1rem" }}>
                <button onClick={toggleSortOrder} style={{ marginRight: "0.5rem" }}>
                    {asc ? "Sort Descending" : "Sort Ascending"}
                </button>

                <button onClick={toggleSortByPrice}>
                    {byPrice ? "Sort by Date" : "Sort by Price"}
                </button>
            </div>
            <div style={styles.ordersList}>
                {orders.map(o => (
                    <div key={o.id} style={styles.orderCard}>
                        <strong>{o.userName}</strong> - {o.orderType} - ${o.totalPrice} - {o.timeDate}
                    </div>
                ))}
            </div>

            {/* Pagination */}
            <div style={styles.pagination}>
                <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    style={styles.button}
                >
                    ◀ Prev
                </button>
                <span style={styles.pageInfo}>{currentPage} / {totalPages}</span>
                <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    style={styles.button}
                >
                    Next ▶
                </button>
            </div>

            {/* Add Order Form */}
            <form onSubmit={addOrder} style={styles.form}>
                <input
                    type="text"
                    placeholder="User Name"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    style={styles.input}
                    required
                />
                <input
                    type="text"
                    placeholder="Order Type"
                    value={orderType}
                    onChange={(e) => setOrderType(e.target.value)}
                    style={styles.input}
                    required
                />
                <input
                    type="number"
                    placeholder="Total Price"
                    value={totalPrice}
                    onChange={(e) => setTotalPrice(e.target.value)}
                    style={styles.input}
                    min="0"
                    step="0.01"
                    required
                />
                <button type="submit" style={styles.addButton}>Add Order</button>
            </form>
        </div>
    );
}

const styles = {
    container: {
        padding: '20px',
        fontFamily: 'Arial, sans-serif',
        maxWidth: '600px',
        margin: 'auto'
    },
    heading: {
        textAlign: 'center',
        marginBottom: '20px'
    },
    ordersList: {
        marginBottom: '20px'
    },
    orderCard: {
        padding: '10px',
        border: '1px solid #ccc',
        borderRadius: '8px',
        marginBottom: '10px',
        backgroundColor: '#f9f9f9'
    },
    pagination: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: '20px'
    },
    button: {
        padding: '8px 12px',
        margin: '0 10px',
        cursor: 'pointer',
        borderRadius: '5px',
        border: '1px solid #ccc',
        background: '#eee'
    },
    pageInfo: {
        fontSize: '16px'
    },
    form: {
        display: 'flex',
        justifyContent: 'center',
        gap: '10px'
    },
    input: {
        padding: '8px',
        flex: 1,
        borderRadius: '5px',
        border: '1px solid #ccc'
    },
    addButton: {
        padding: '8px 12px',
        borderRadius: '5px',
        border: 'none',
        backgroundColor: '#28a745',
        color: '#fff',
        cursor: 'pointer'
    }
};
