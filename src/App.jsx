import React, { useState, useRef } from 'react';
import './App.css';

const App = () => {
  const [activeTab, setActiveTab] = useState('upload');
  const [aiScore, setAiScore] = useState(null);
  const [text, setText] = useState('');
  const fileInputRef = useRef(null);

  const handleTabClick = (tab) => {
    setActiveTab(tab);
  };

  const handleCheckContent = () => {
    // Giả lập kiểm tra nội dung AI
    // Trong thực tế, bạn sẽ gọi API ở đây
    if (text.trim() !== '') {
      const randomScore = Math.floor(Math.random() * 30) + 70; // Tạo điểm ngẫu nhiên từ 70-99
      setAiScore(randomScore);
    } else {
      alert('Vui lòng nhập văn bản hoặc tải lên tệp để kiểm tra');
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Giả lập đọc file và kiểm tra
      setTimeout(() => {
        const randomScore = Math.floor(Math.random() * 30) + 70;
        setAiScore(randomScore);
        setText(`Đã tải lên tệp: ${file.name}`);
      }, 1000);
    }
  };

  const handleSampleText = () => {
    const sampleText = "Sáng nay tôi đi bộ ra quán cà phê đầu hẻm như mọi ngày. Trời hơi âm u, kiểu thời tiết báo hiệu sắp có mưa nhưng vẫn đủ mát để thấy dễ chịu. Quán khá đông, vậy mà tôi lại may mắn có đúng cái bàn nhỏ cạnh cửa sổ. Ngồi xuống, tôi gọi một ly cà phê sữa đá và mở điện thoại kiểm tra vài tin nhắn còn đang đợi. Mọi thứ diễn ra rất bình thường, nhưng không hiểu sao cảm giác lúc đó lại yên ả hơn mọi ngày, giống như mình vừa trốn được khỏi nhịp sống lúc nào cũng vội vàng.";
    setText(sampleText);
  };

  const handleMakeHuman = () => {
    // Giả lập làm cho nội dung giống con người hơn
    alert('Tính năng "Làm cho nội dung giống con người" đang được phát triển!');
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Máy dò AI bởi nhóm của phụ huynh</h1>
        <p>Duy trì tính xác thực của bài viết của bạn bằng cách xác định nội dung do AI tạo ra.</p>
      </header>

      <div className="container">
        <div className="input-section">
          <h2>Nhập văn bản vào đây hoặc tải lên tệp để kiểm tra Nội dung AI.</h2>
          
          <div className="tabs">
            <div 
              className={`tab ${activeTab === 'paste' ? 'active' : ''}`}
              onClick={() => handleTabClick('paste')}
            >
              Dán văn bản
            </div>
            <div 
              className={`tab ${activeTab === 'sample' ? 'active' : ''}`}
              onClick={() => handleTabClick('sample')}
            >
              Văn bản mẫu
            </div>
            <div 
              className={`tab ${activeTab === 'upload' ? 'active' : ''}`}
              onClick={() => handleTabClick('upload')}
            >
              Tải lên tập tin
            </div>
          </div>

          <div className="input-area">
            {activeTab === 'paste' && (
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Dán văn bản của bạn vào đây..."
                rows="10"
              />
            )}
            
            {activeTab === 'sample' && (
              <div className="sample-section">
                <button className="sample-btn" onClick={handleSampleText}>
                  Sử dụng văn bản mẫu
                </button>
                {text && (
                  <div className="sample-text">
                    <p>{text}</p>
                  </div>
                )}
              </div>
            )}
            
            {activeTab === 'upload' && (
              <div className="upload-section">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  style={{ display: 'none' }}
                />
                <button 
                  className="upload-btn"
                  onClick={() => fileInputRef.current.click()}
                >
                  Chọn tệp để tải lên
                </button>
                {text && (
                  <div className="uploaded-file">
                    <p>{text}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          <button className="check-btn" onClick={handleCheckContent}>
            Kiểm tra nội dung AI
          </button>
        </div>

        {aiScore !== null && (
          <div className="result-section">
            <div className="score-display">
              <h2>{aiScore}% Nội dung AI</h2>
              <div className="score-bar">
                <div 
                  className="score-fill" 
                  style={{ width: `${aiScore}%` }}
                ></div>
              </div>
              <p className="score-text">
                {aiScore}% văn bản của bạn có dấu hiệu được tạo ra bởi AI
              </p>
            </div>

            <div className="verified-by">
              <h3>Kiểm tra kỹ bởi</h3>
              <div className="verifiers">
                <span>AI.Phúc</span>
                <span>AI.Duyên</span>
                <span>AI.Thư</span>
                <span>AI.Hoàng</span>
              </div>
            </div>

            <div className="improvement-section">
              <h3>Làm cho nội dung của bạn trở nên nguyên bản 100%</h3>
              <ul>
                <li>Nhận văn bản có giọng điệu giống con người 100%</li>
                <li>Giữ nguyên ý nghĩa ban đầu của bạn</li>
                <li>Vượt qua tất cả các máy dò AI chính</li>
              </ul>
              <button className="humanize-btn" onClick={handleMakeHuman}>
                Làm cho giống con người
              </button>
            </div>
          </div>
        )}

        <div className="rating-section">
          <div className="rating">
            <span className="stars">★★★★☆</span>
            <span className="rating-text">4.5/5 - Dựa trên 5,000,623 đánh giá</span>
          </div>
        </div>
      </div>

      <footer className="footer">
        <p>Nhóm của phụ huynh</p>
        <div className="footer-links">
          <span>Kiểm tra đạo văn</span>
          <span>Biên tập Tự nhiên AI</span>
          <span>Máy dò AI</span>
          <span>Công cụ AI</span>
          <span>Giá cả</span>
        </div>
      </footer>
    </div>
  );
};

export default App;