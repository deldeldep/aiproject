import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import {
  doc,
  setDoc,
  getDoc,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import "../styles/profile.scss";

const Profile = () => {
  const [user, setUser] = useState(null);

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [photo, setPhoto] = useState("");

  const [preview, setPreview] = useState("");

  const navigate = useNavigate();

  // 🔥 로그인 체크
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        navigate("/login");
      } else {
        setUser(currentUser);
      }
    });

    return () => unsubscribe();
  }, []);

  // 🔥 기존 프로필 불러오기
  useEffect(() => {
    if (!user) return;

    const loadProfile = async () => {
      const docRef = doc(db, "users", user.uid);
      const snap = await getDoc(docRef);

      if (snap.exists()) {
        const data = snap.data();
        setName(data.name || user.displayName || "");
        setBio(data.bio || "");
        setPreview(data.photoURL || user.photoURL || "");
      } else {
        setName(user.displayName || "");
      }
    };

    loadProfile();
  }, [user]);

  // 🔥 이미지 업로드 (미리보기)
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setPreview(url);
    setPhoto(file);
  };

  // 🔥 저장
  const handleSave = async () => {
    if (!user) return;

    try {
      await setDoc(
        doc(db, "users", user.uid),
        {
          name,
          bio,
          photoURL: preview,
          updatedAt: new Date(),
        },
        { merge: true }
      );

      alert("프로필이 저장되었습니다.");
    } catch (error) {
      console.error(error);
    }
  };

  if (!user) return null;

  return (
    <main className="profile-page">
      <div className="profile-inner">

        <h1>프로필 설정</h1>

        <div className="profile-card">

          {/* 이미지 */}
          <div className="profile-image">
            <div className="avatar">
              {preview ? (
                <img src={preview} alt="profile" />
              ) : (
                <span>{user.email[0]}</span>
              )}
            </div>

            <label className="upload-btn">
              사진 변경
              <input type="file" onChange={handleImageChange} />
            </label>
          </div>

          {/* 정보 */}
          <div className="profile-form">

            <div className="form-group">
              <label>이메일</label>
              <input type="text" value={user.email} disabled />
            </div>

            <div className="form-group">
              <label>닉네임</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="닉네임을 입력하세요"
              />
            </div>

            <div className="form-group">
              <label>자기소개</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="자기소개를 작성해보세요"
              />
            </div>

            <button className="save-btn" onClick={handleSave}>
              저장하기
            </button>

          </div>
        </div>

      </div>
    </main>
  );
};

export default Profile;