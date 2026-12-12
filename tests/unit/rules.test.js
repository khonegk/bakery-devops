const { calcReadyHours, validate } = require('../../src/rules');

describe('calcReadyHours — срок готовности, ч', () => {
  test('обычный заказ — 48 часов', () => {
    expect(calcReadyHours('standard')).toBe(48);
  });

  test('срочный заказ — 12 часов', () => {
    expect(calcReadyHours('urgent')).toBe(12);
  });

  test('сверхсрочный заказ — 4 часа', () => {
    expect(calcReadyHours('express')).toBe(4);
  });

  test('неизвестное значение вызывает ошибку', () => {
    expect(() => calcReadyHours('abc')).toThrow();
  });
});

describe('validate — проверка данных', () => {
  test('правильная запись не содержит ошибок', () => {
    const body = {
      client: 'Мамедова Саида',
      item: 'Торт Наполеон',
      weight_g: 2000,
      urgency: 'standard',
    };

    expect(validate(body)).toEqual([]);
  });

  test('пустая запись содержит четыре ошибки', () => {
    expect(validate({})).toHaveLength(4);
  });
});
