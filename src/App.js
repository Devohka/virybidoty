import "./App.css";

import { useState, useEffect, useRef } from "react";

export function useProgramToggle(
  url = "https://api.npoint.io/d16edd21dcbfaaf02168",
) {
  const [data, setData] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Зберігаємо актуальний data у ref для безпечного читання в setInterval
  const dataRef = useRef(data);
  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  // 1. Початкове отримання даних
  useEffect(() => {
    fetch(url)
      .then((res) => res.json())
      .then((json) => setData(json))
      .catch((err) => console.error("Помилка завантаження:", err));
  }, [url]);

  // 2. Кожні 5 секунд скидаємо `useVirus` в `false` та відправляємо на сервер
  useEffect(() => {
    const intervalId = setInterval(async () => {
      const currentData = dataRef.current;
      if (!currentData?.viewProgram) return;

      // Створюємо оновлений об'єкт, де useVirus завжди false
      const updatedData = {
        ...currentData,
        viewProgram: {
          ...currentData.viewProgram,
          useVirus: false,
        },
      };

      try {
        const response = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updatedData),
        });

        if (!response.ok) {
          throw new Error("Не вдалося оновити useVirus");
        }

        // Оновлюємо React-стан, щоб у клієнта useVirus став false
        setData(updatedData);
        console.log("useVirus успішно скинуто в false");
      } catch (err) {
        console.error("Помилка фонового скидання useVirus:", err);
      }
    }, 10 * 1000);

    return () => clearInterval(intervalId);
  }, [url]);

  // 3. Ручне перемикання першого ключа (useProgram)
  const toggleProgram = async (e) => {
    e.preventDefault();
    if (!data) return;

    const updatedData = {
      ...data,
      viewProgram: {
        ...data.viewProgram,
        useProgram: !data.viewProgram.useProgram,
      },
    };

    setData(updatedData);

    try {
      setIsSaving(true);
      const response = await fetch(url, {
        method: "POST",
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
    } finally {
      setIsSaving(false);
    }
  };

  return { data, toggleProgram, isSaving };
}

function App() {
  const { data, toggleProgram, isSaving } = useProgramToggle();

  console.log(data?.viewProgram);
  const isProgramActive = data?.viewProgram?.useProgram;
  const isVirusActive = data?.viewProgram?.useVirus;
  // Визначаємо колір фону залежно від стану
  const buttonStyle = {
    backgroundColor: isProgramActive ? "green" : "Red",
  };

  // const bodyStyle = {
  //   backgroundColor: isProgramActive ? "darkgreen" : "darkred",
  // };

console.log(isSaving);
  return (
    <div
    //  className="bagrond"
      className={isProgramActive ? "bagrondCan" : "bagrondNotCan" }
    >
      <div className="box">



        <h1 className="title">ВИРУБИ ДОТУ НАХУЙ</h1>

        <form className="form" onSubmit={toggleProgram}>
          <p className="text">
            Програма: {isVirusActive ? "Активна" : "Неактивна"}
          </p>
          <p className="text"> 
            Програма: {isProgramActive ? "не закриває" : "закриває!"}
          </p>

          <button
            className="button"
            // onClick={toggleProgram}
            disabled={isSaving || !data}
            style={buttonStyle}
          />
        </form>
      </div>
    </div>
  );
}

export default App;
