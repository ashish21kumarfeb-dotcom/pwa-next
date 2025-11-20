export type PushSubscriptionJSON = any;

const subscriptions: PushSubscriptionJSON[] = [];

export function addSubscription(sub: PushSubscriptionJSON) {
  subscriptions.push(sub);
}

export function getSubscriptions() {
  return subscriptions;
}

export function clearSubscriptions() {
  subscriptions.length = 0;
}
