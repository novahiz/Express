import { useMemo } from 'react';
import { useOrderStore } from '../store/use-order-store';

export const useEnterpriseDebt = () => {
  const { orders } = useOrderStore();

  const debt = useMemo(() => {
    let totalDebt = 0;
    let pendingAmount = 0;
    let overdueAmount = 0;
    let sanctionedAmount = 0;
    let totalPenalty = 0;

    orders.forEach(order => {
      if (order.status === 'delivered' && order.paymentStatus === 'pending') {
        const price = order.priceValue || 2500;
        const deliveredAt = new Date(order.deliveredAt || order.date);
        const diffHours = (new Date().getTime() - deliveredAt.getTime()) / (1000 * 60 * 60);

        let penalty = 0;
        if (diffHours > 72) {
          penalty = price * 0.1;
          sanctionedAmount += price;
        } else if (diffHours > 48) {
          overdueAmount += price;
        } else {
          pendingAmount += price;
        }

        totalDebt += price + penalty;
        totalPenalty += penalty;
      }
    });

    return {
      totalDebt,
      pendingAmount,
      overdueAmount,
      sanctionedAmount,
      totalPenalty
    };
  }, [orders]);

  return debt;
};

