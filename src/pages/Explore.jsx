import React, { useState, useContext, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { TravelContext } from "../App";
import { fetchPlaceImage } from "../api/unsplashApi";
import { auth, db } from "../firebase";
import {
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  collection,
} from "firebase/firestore";
import "../styles/explore.scss";

const Explore = () => {
  const { places, loading } = useContext(TravelContext);
  const navigate = useNavigate();

  const [images, setImages] = useState({});
  const [likedPlaces, setLikedPlaces] = useState({});

  useEffect(() => {
    if (!places || places.length === 0) return;

    const loadImages = async () => {
      const results = await Promise.all(
        places.map(async (place) => {
          const placeId = place?.properties?.place_id;
          const name = place?.properties?.name;
          const country = place?.properties?.country;

          if (!placeId || !name) return null;

          try {
            const query = `${name} ${country || ""}`;
            const image = await fetchPlaceImage(query);
            return [placeId, image || "/img/no-image.jpg"];
          } catch (error) {
            return [placeId, "/img/no-image.jpg"];
          }
        })
      );

      const imageMap = Object.fromEntries(results.filter(Boolean));
      setImages(imageMap);
    };

    loadImages();
  }, [places]);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const tripsRef = collection(db, "users", user.uid, "trips");

    const unsubscribe = onSnapshot(tripsRef, (snapshot) => {
      const likedMap = {};
      snapshot.forEach((doc) => {
        likedMap[doc.id] = true;
      });
      setLikedPlaces(likedMap);
    });

    return () => unsubscribe();
  }, []);

  if (loading || !Array.isArray(places)) {
    return <p className="explore-loading">로딩중...</p>;
  }

  const handleLike = async (place) => {
    const user = auth.currentUser;

    if (!user) {
      alert("회원가입 후 이용해주세요.");
      navigate("/signup");
      return;
    }

    const placeId = place.properties.place_id;
    const name = place.properties.name;
    const country = place.properties.country;

    try {
      await setDoc(doc(db, "users", user.uid, "trips", String(placeId)), {
        name,
        country,
        image: images[placeId] || "/img/no-image.jpg",
        status: "planned",
        createdAt: new Date(),
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleUnlike = async (placeId) => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      await deleteDoc(doc(db, "users", user.uid, "trips", String(placeId)));
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <main className="explore-page">
      <section className="explore-hero">
        <div className="explore-hero__inner">
          <p className="explore-hero__subtitle">Explore destinations</p>
          <h1>원하는 여행지를 둘러보고 <br /> 나만의 여행을 계획해보세요</h1>
          <p className="explore-hero__desc">
            다양한 장소를 탐색하고, 마음에 드는 여행지를 저장해보세요.
          </p>
        </div>
      </section>

      <section className="explore-content">
        <div className="explore-content__inner">
          <div className="explore-head">
            <h2>추천 여행지</h2>
            <p>총 {places.length}개의 장소를 둘러볼 수 있습니다.</p>
          </div>

          <ul className="explore-list">
            {places.map((place) => {
              const placeId = place.properties.place_id;
              const name = place.properties.name;
              const country = place.properties.country;
              const isLiked = likedPlaces[placeId];

              return (
                <li key={placeId} className="explore-card">
                  <Link
                    to={`/explore/detail?pid=${placeId}`}
                    className="explore-card__link"
                  >
                    <div className="explore-card__thumb">
                      <img
                        src={images[placeId] || "/img/no-image.jpg"}
                        alt={name}
                      />
                    </div>

                    <div className="explore-card__body">
                      <p className="explore-card__category">
                        {country || "Travel Spot"}
                      </p>
                      <h3>{name}</h3>
                      <p className="explore-card__desc">
                        {place.properties.formatted ||
                          place.properties.address_line2 ||
                          place.properties.opening_hours ||
                          "상세 페이지에서 여행지 정보를 확인해보세요."}
                      </p>
                    </div>
                  </Link>

                  <div className="explore-card__footer">
                    {isLiked ? (
                      <button
                        className="like-btn liked"
                        onClick={() => handleUnlike(placeId)}
                      >
                        찜 취소
                      </button>
                    ) : (
                      <button
                        className="like-btn"
                        onClick={() => handleLike(place)}
                      >
                        찜하기
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </main>
  );
};

export default Explore;