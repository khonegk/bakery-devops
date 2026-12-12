// Бизнес-правило: срочность -> срок готовности, ч
const LEVELS = {
  standard: 48, // обычный
  urgent: 12, // срочный
  express: 3, // сверхсрочный
};

function calcReadyHours(level) {
  if (!Object.hasOwn(LEVELS, level)) {
    throw new Error(`Неизвестное значение urgency: ${level}`);
  }
  return LEVELS[level];
}

function validate(body) {
  const errors = [];

  if (typeof body.client !== 'string' || body.client.trim().length < 2) {
    errors.push('client: заказчик, не меньше 2 символов');
  }
  if (typeof body.item !== 'string' || body.item.trim().length < 2) {
    errors.push('item: изделие, не меньше 2 символов');
  }
  if (!Number.isInteger(body.weight_g) || body.weight_g <= 0) {
    errors.push('weight_g: целое число больше 0');
  }
  if (!Object.hasOwn(LEVELS, body.urgency)) {
    errors.push(`urgency: одно из ${Object.keys(LEVELS).join(', ')}`);
  }

  return errors;
}

module.exports = { LEVELS, calcReadyHours, validate };
