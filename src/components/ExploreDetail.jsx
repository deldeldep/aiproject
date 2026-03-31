import { useSearchParams, useNavigate } from "react-router-dom";
import { useContext, useEffect, useState } from "react";
import { TravelContext } from "../App";
import { fetchPlaceImage } from "../api/unsplashApi";
import { auth, db } from "../firebase";
import { doc, setDoc, deleteDoc, onSnapshot } from "firebase/firestore";
import "../styles/ExploreDetail.scss";

const ExploreDetail = () => {
  const { places, loading: contextLoading } = useContext(TravelContext);

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const placeId = searchParams.get("pid");

  const [place, setPlace] = useState(null);
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    if (!placeId || places.length === 0) return;

    const found = places.find(
      (item) => String(item.properties.place_id) === placeId
    );

    setPlace(found);
  }, [placeId, places]);

  useEffect(() => {
    if (!place?.properties?.name) return;

    const loadImage = async () => {
      try {
        const query = `${place.properties.name} ${place.properties.country}`;
        const img = await fetchPlaceImage(query);
        setImage(img || "/img/no-image.jpg");
      } catch {
        setImage("/img/no-image.jpg");
      } finally {
        setLoading(false);
      }
    };

    loadImage();
  }, [place]);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user || !placeId) return;

    const tripRef = doc(db, "users", user.uid, "trips", placeId);

    const unsubscribe = onSnapshot(tripRef, (docSnap) => {
      setIsLiked(docSnap.exists());
    });

    return () => unsubscribe();
  }, [placeId]);

  if (contextLoading || loading) return <p className="detail-loading">로딩중...</p>;
  if (!place) return <p className="detail-loading">여행지 정보를 찾을 수 없습니다.</p>;

  const {
    name,
    website,
    district,
    categories,
    address_line1,
    address_line2,
    country,
    city,
  } = place.properties;

  const handleLike = async () => {
    const user = auth.currentUser;

    if (!user) {
      alert("회원가입 후 이용해주세요.");
      navigate("/signup");
      return;
    }

    await setDoc(doc(db, "users", user.uid, "trips", placeId), {
      name,
      country,
      city,
      image,
      status: "planned",
      createdAt: new Date(),
    });
  };

  const handleUnlike = async () => {
    const user = auth.currentUser;
    if (!user) return;

    await deleteDoc(doc(db, "users", user.uid, "trips", placeId));
  };

  return (
    <main className="explore-detail">
      {/* HERO */}
      <section className="detail-hero">
        <img src={image} alt={name} />

        <div className="detail-hero__overlay">
          <p>{country}</p>
          <h1>{name}</h1>
        </div>
      </section>

      {/* CONTENT */}
      <section className="detail-content">
        <div className="detail-content__inner">

          <div className="detail-main">
            <div className="detail-info">
              <h2>여행지 정보</h2>

              <ul>
                {categories && (
                  <li>
                    <strong>카테고리</strong>
                    <span>
                      {categories
                        .map((c) => c.replaceAll(".", " · "))
                        .join(", ")}
                    </span>
                  </li>
                )}

                {district && (
                  <li>
                    <strong>지역</strong>
                    <span>{district}</span>
                  </li>
                )}

                {(address_line1 || address_line2) && (
                  <li>
                    <strong>주소</strong>
                    <span>
                      {address_line1} {address_line2}
                    </span>
                  </li>
                )}

                {(city || country) && (
                  <li>
                    <strong>위치</strong>
                    <span>
                      {city} / {country}
                    </span>
                  </li>
                )}

                {website && (
                  <li>
                    <strong>웹사이트</strong>
                    <a href={website} target="_blank" rel="noreferrer">
                      바로가기
                    </a>
                  </li>
                )}
              </ul>
            </div>

            <div className="detail-action">
              {isLiked ? (
                <button className="like-btn liked" onClick={handleUnlike}>
                  찜 취소
                </button>
              ) : (
                <button className="like-btn" onClick={handleLike}>
                  찜하기
                </button>
              )}
            </div>
          </div>

        </div>
      </section>
    </main>
  );
};

export default ExploreDetail;