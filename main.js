// ================================
// Завдання 1: Observer
// ================================

class Subject {
  constructor(name) {
    this.name = name;
    this.state = null;
    this.observers = new Set();
  }

  addObserver(observer) {
    this.observers.add(observer);
  }

  removeObserver(observer) {
    this.observers.delete(observer);
  }

  notify() {
    for (const observer of this.observers) {
      observer.update(this);
    }
  }

  setState(newState) {
    this.state = newState;
    console.log(`\n[Subject:${this.name}] Новий стан:`, this.state);
    this.notify();
  }
}

class LoggerObserver {
  constructor(id) {
    this.id = id;
  }

  update(subject) {
    console.log(`[Logger ${this.id}] Отримано оновлення від ${subject.name}:`, subject.state);
  }
}

class UiObserver {
  constructor(componentName) {
    this.componentName = componentName;
  }

  update(subject) {
    console.log(`[UI:${this.componentName}] Перемальовка за станом ${subject.name}:`, subject.state);
  }
}

class AnalyticsObserver {
  update(subject) {
    console.log(`[Analytics] Збережено подію зміни стану ${subject.name}`);
  }
}

function runObserverDemo() {
  console.log("\n========== DEMO 1: OBSERVER ==========");

  const weatherStation = new Subject("WeatherStation");

  const logger = new LoggerObserver("A1");
  const ui = new UiObserver("Dashboard");
  const analytics = new AnalyticsObserver();

  weatherStation.addObserver(logger);
  weatherStation.addObserver(ui);
  weatherStation.addObserver(analytics);

  weatherStation.setState({ temperature: 21, humidity: 48 });
  weatherStation.setState({ temperature: 24, humidity: 42 });

  weatherStation.removeObserver(ui);
  console.log("\n[Observer] UI-віджет відписано.");

  weatherStation.setState({ temperature: 19, humidity: 55 });
}

// ================================
// Завдання 2: Mediator
// ================================

class Mediator {
  constructor() {
    this.participants = new Set();
  }

  register(participant) {
    this.participants.add(participant);
  }

  send(message, sender) {
    for (const participant of this.participants) {
      if (participant !== sender) {
        participant.receive(message, sender);
      }
    }
  }
}

class Participant {
  constructor(name, mediator) {
    this.name = name;
    this.mediator = mediator;
    this.mediator.register(this);
  }

  send(message) {
    console.log(`\n[${this.name}] Надсилає: "${message}"`);
    this.mediator.send(message, this);
  }

  receive(message, sender) {
    console.log(`[${this.name}] Отримав від ${sender.name}: "${message}"`);
  }
}

function runMediatorDemo() {
  console.log("\n========== DEMO 2: MEDIATOR ==========");

  const mediator = new Mediator();

  const anna = new Participant("Анна", mediator);
  const bohdan = new Participant("Богдан", mediator);
  const katia = new Participant("Катя", mediator);

  anna.send("Привіт усім!");
  bohdan.send("Я підготував звіт.");
  katia.send("Дякую, отримала.");
}

// =============================================
// Завдання 3: Комбінація Observer + Mediator
// =============================================

class RoomSubject {
  constructor(roomName) {
    this.roomName = roomName;
    this.subscribers = new Set();
  }

  subscribe(user) {
    this.subscribers.add(user);
    console.log(`[Room:${this.roomName}] ${user.name} підписався.`);
  }

  unsubscribe(user) {
    this.subscribers.delete(user);
    console.log(`[Room:${this.roomName}] ${user.name} відписався.`);
  }

  notify(messagePayload) {
    for (const user of this.subscribers) {
      user.update(this.roomName, messagePayload);
    }
  }

  postMessage(sender, text) {
    const payload = {
      from: sender.name,
      text,
      timestamp: new Date().toLocaleTimeString("uk-UA"),
    };

    console.log(`\n[Room:${this.roomName}] ${sender.name}: ${text}`);
    this.notify(payload);
  }
}

class ChatMediator {
  constructor() {
    this.rooms = new Map();
  }

  createRoom(roomName) {
    if (!this.rooms.has(roomName)) {
      this.rooms.set(roomName, new RoomSubject(roomName));
      console.log(`[Mediator] Створено кімнату: ${roomName}`);
    }
  }

  joinRoom(roomName, user) {
    const room = this.rooms.get(roomName);
    if (!room) {
      throw new Error(`Кімнати ${roomName} не існує`);
    }
    room.subscribe(user);
  }

  leaveRoom(roomName, user) {
    const room = this.rooms.get(roomName);
    if (!room) {
      throw new Error(`Кімнати ${roomName} не існує`);
    }
    room.unsubscribe(user);
  }

  sendToRoom(roomName, sender, text) {
    const room = this.rooms.get(roomName);
    if (!room) {
      throw new Error(`Кімнати ${roomName} не існує`);
    }

    if (!room.subscribers.has(sender)) {
      console.log(`[Mediator] ${sender.name} не підписаний на ${roomName}. Повідомлення відхилено.`);
      return;
    }

    room.postMessage(sender, text);
  }
}

class ChatUser {
  constructor(name, mediator) {
    this.name = name;
    this.mediator = mediator;
  }

  subscribe(roomName) {
    this.mediator.joinRoom(roomName, this);
  }

  unsubscribe(roomName) {
    this.mediator.leaveRoom(roomName, this);
  }

  send(roomName, text) {
    this.mediator.sendToRoom(roomName, this, text);
  }

  update(roomName, payload) {
    console.log(
      `[${this.name}] (${roomName}) ${payload.timestamp} | ${payload.from}: ${payload.text}`
    );
  }
}

function runCombinedChatDemo() {
  console.log("\n========== DEMO 3: OBSERVER + MEDIATOR CHAT ==========");

  const chatMediator = new ChatMediator();
  chatMediator.createRoom("frontend");
  chatMediator.createRoom("backend");
  chatMediator.createRoom("random");

  const olena = new ChatUser("Олена", chatMediator);
  const taras = new ChatUser("Тарас", chatMediator);
  const iryna = new ChatUser("Ірина", chatMediator);
  const max = new ChatUser("Макс", chatMediator);

  olena.subscribe("frontend");
  taras.subscribe("frontend");

  iryna.subscribe("backend");
  taras.subscribe("backend");

  max.subscribe("random");
  olena.subscribe("random");

  olena.send("frontend", "Хто оновив стилі в header?");
  taras.send("frontend", "Я оновив, перевірте гілку feature/ui-fix.");

  iryna.send("backend", "API для логіна готове.");
  taras.send("backend", "Добре, інтегрую сьогодні.");

  max.send("random", "Хто на каву о 15:00?");
  olena.send("random", "Я за!");

  iryna.send("frontend", "Я вас чую?"); // не підписана => відхилення

  olena.unsubscribe("random");
  max.send("random", "Олено, ти тут?"); // отримає лише Макс
}

// Запуск усіх демонстрацій
runObserverDemo();
runMediatorDemo();
runCombinedChatDemo();
