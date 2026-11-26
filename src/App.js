import "./App.css";

import { useState, useEffect } from "react";

export function useProgramToggle(
  url = "https://api.npoint.io/d16edd21dcbfaaf02168",
) {
  const [data, setData] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // 1. Отримання початкових даних із сервера
  useEffect(() => {
    fetch(url)
      .then((res) => res.json())
      .then((json) => setData(json))
      .catch((err) => console.error("Помилка завантаження:", err));
  }, [url]);

  // 2. Функція зміни та відправки даних назад на сервер
  const toggleProgram = async () => {
    // if (!data) return;

    // Створюємо новий об'єкт із протилежним значенням useProgram
    const updatedData = {
      ...data,
      viewProgram: {
        ...data.viewProgram,
        useProgram: !data.viewProgram.useProgram,
      },
    };

    // Оновлюємо стан у React (щоб інтерфейс змінився миттєво)
    setData(updatedData);

    // Відправляємо оновлений JSON назад на npoint.io
    try {
      setIsSaving(true);
      const response = await fetch(url, {
        method: "POST", // npoint.io приймає POST або PUT для перезапису даних
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedData),
      });

      if (!response.ok) {
        throw new Error("Не вдалося зберегти дані на сервері");
      }
    } catch (err) {
      console.error("Помилка збереження:", err);
      // За потреби можна відкотити стан назад при помилці
    } finally {
      setIsSaving(false);
    }
  };

  return { data, toggleProgram, isSaving };
}

function App() {
  const { data, toggleProgram, isSaving } = useProgramToggle();

  const isProgramActive = data?.viewProgram?.useProgram;

  // Визначаємо колір фону залежно від стану
  const buttonStyle = {
    backgroundColor: isProgramActive ? "green" : "red",

  };

  return (
    <div className="bagrond">
      <div className="box">
        <h1 className="title">ВИРУБИ НАХУЙ ДОТУ ОЛЕГУ</h1>
        <button
          className="button"
          onClick={toggleProgram}
          disabled={isSaving || !data}
          style={buttonStyle}
        />
      </div>
    </div>
  );
}

export default App;
