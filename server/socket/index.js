export const initSocket = (io) => {
  io.on('connection', (socket) => {
    socket.on('join_restaurant', (restaurantId) => {
      socket.join(restaurantId);
    });

    socket.on('join_order', (orderId) => {
      socket.join(`order_${orderId}`);
    });

    socket.on('disconnect', () => {});
  });
};
