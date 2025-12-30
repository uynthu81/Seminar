import React, { useState, useRef } from 'react';
import './App.css';
import aiApi from './api/aiApi';

const App = () => {
  const [activeTab, setActiveTab] = useState('paste');
  const [result, setResult] = useState(null);
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const fileInputRef = useRef(null);

  const handleTabClick = (tab) => {
    setActiveTab(tab);
    setResult(null);
    setError(null);
  };

  const handleCheckContent = async () => {
    if (!text.trim() && !uploadedFile) {
      setError('Vui lòng nhập văn bản hoặc tải lên tệp để kiểm tra');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      let response;
      
      if (activeTab === 'upload' && uploadedFile) {
        // Check file size (limit 10MB)
        if (uploadedFile.size > 10 * 1024 * 1024) {
          throw new Error('File quá lớn. Vui lòng chọn file nhỏ hơn 10MB');
        }
        
        response = await aiApi.predictFile(uploadedFile);
        setText(response.text_preview || `Đã tải lên tệp: ${uploadedFile.name}`);
      } else {
        // Check text length
        if (text.length < 50) {
          setError('Văn bản quá ngắn. Vui lòng nhập ít nhất 50 ký tự');
          setIsLoading(false);
          return;
        }
        
        response = await aiApi.predictText(text);
      }

      if (response.success) {
        setResult(response);
      } else {
        throw new Error('Không thể phân tích văn bản');
      }
    } catch (err) {
      console.error('Error:', err);
      setError(err.message || 'Có lỗi xảy ra. Vui lòng thử lại!');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadedFile(file);
      setText('');
      setResult(null);
      setError(null);
    }
  };

  const handleSampleText = () => {
    const sampleText = "Sáng nay tôi đi bộ ra quán cà phê đầu hẻm như mọi ngày. Trời hơi âm u, kiểu thời tiết báo hiệu sắp có mưa nhưng vẫn đủ mát để thấy dễ chịu. Quán khá đông, vậy mà tôi lại may mắn có đúng cái bàn nhỏ cạnh cửa sổ. Ngồi xuống, tôi gọi một ly cà phê sữa đá và mở điện thoại kiểm tra vài tin nhắn còn đang đợi. Mọi thứ diễn ra rất bình thường, nhưng không hiểu sao cảm giác lúc đó lại yên ả hơn mọi ngày, giống như mình vừa trốn được khỏi nhịp sống lúc nào cũng vội vàng.";
    setText(sampleText);
    setUploadedFile(null);
    setResult(null);
    setError(null);
  };

  const handleMakeHuman = () => {
    if (!result) {
      alert('Vui lòng kiểm tra nội dung trước khi làm cho giống con người');
      return;
    }
    
    // Thực hiện humanize text
    const newText = humanizeText(text);
    setText(newText);
    setResult(null);
    setError(null);
  };

  const humanizeText = (text) => {
    // Simple humanization - in real app, you would call an API
    // This is just a placeholder
    return text
      .replace(/\. /g, '. ')
      .replace(/, /g, ', ')
      + " [Đã được điều chỉnh để tự nhiên hơn]";
  };

  const handleReset = () => {
    setText('');
    setResult(null);
    setError(null);
    setUploadedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getScoreColor = (score) => {
    if (score < 30) return '#4CAF50'; // Green for human
    if (score < 70) return '#FF9800'; // Orange for mixed
    return '#F44336'; // Red for AI
  };

  const getResultMessage = (score) => {
    if (score < 30) return 'Có vẻ như con người viết';
    if (score < 70) return 'Có dấu hiệu của AI';
    return 'Khả năng cao là AI viết';
  };

  return (
    <div className="app">
      <header className="header">
        <h1>🔍 Máy dò AI - Nhóm của phụ huynh</h1>
        <p>Phát hiện nội dung do AI tạo ra với độ chính xác cao. Duy trì tính xác thực trong mọi bài viết.</p>
      </header>

      <div className="container">
        <div className="input-section">
          <h2>Nhập văn bản hoặc tải lên tệp để kiểm tra</h2>
          
          <div className="tabs">
            <button 
              className={`tab ${activeTab === 'paste' ? 'active' : ''}`}
              onClick={() => handleTabClick('paste')}
            >
              ✍️ Dán văn bản
            </button>
            <button 
              className={`tab ${activeTab === 'sample' ? 'active' : ''}`}
              onClick={() => handleTabClick('sample')}
            >
              📋 Văn bản mẫu
            </button>
            <button 
              className={`tab ${activeTab === 'upload' ? 'active' : ''}`}
              onClick={() => handleTabClick('upload')}
            >
              📁 Tải lên tập tin
            </button>
          </div>

          <div className="input-area">
            {activeTab === 'paste' && (
              <div className="text-input-container">
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Dán văn bản của bạn vào đây (ít nhất 50 ký tự)..."
                  rows="10"
                  className="text-area"
                />
                <div className="text-counter">
                  {text.length} ký tự
                </div>
              </div>
            )}
            
            {activeTab === 'sample' && (
              <div className="sample-section">
                <button className="sample-btn" onClick={handleSampleText}>
                  📝 Sử dụng văn bản mẫu
                </button>
                {text && (
                  <div className="sample-text">
                    <p>{text}</p>
                    <div className="text-counter">
                      {text.length} ký tự
                    </div>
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
                  accept=".txt,.pdf,.docx"
                  style={{ display: 'none' }}
                />
                <div className="upload-area" onClick={() => fileInputRef.current.click()}>
                  <div className="upload-icon">📁</div>
                  <p>Nhấn để chọn tệp hoặc kéo thả vào đây</p>
                  <p className="upload-hint">Hỗ trợ: .txt, .pdf, .docx (tối đa 10MB)</p>
                </div>
                {uploadedFile && (
                  <div className="uploaded-file-info">
                    <p>📄 {uploadedFile.name} ({(uploadedFile.size / 1024).toFixed(1)} KB)</p>
                    <button 
                      className="remove-btn"
                      onClick={() => {
                        setUploadedFile(null);
                        fileInputRef.current.value = '';
                      }}
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
            )}

            {error && (
              <div className="error-message">
                ⚠️ {error}
              </div>
            )}
          </div>

          <div className="action-buttons">
            <button 
              className="check-btn" 
              onClick={handleCheckContent}
              disabled={isLoading || (!text.trim() && !uploadedFile)}
            >
              {isLoading ? (
                <>
                  <span className="spinner"></span>
                  Đang phân tích...
                </>
              ) : (
                '🔍 Kiểm tra nội dung AI'
              )}
            </button>
            
            <button 
              className="reset-btn"
              onClick={handleReset}
            >
              🔄 Làm mới
            </button>
          </div>
        </div>

        {result && (
          <div className="result-section">
            <div className="score-display">
              <h2 className="score-title">
                {getResultMessage(result.ai_score)}
              </h2>
              
              <div className="score-details">
                <div className="score-item">
                  <span className="score-label">Nội dung AI:</span>
                  <span 
                    className="score-value" 
                    style={{ color: getScoreColor(result.ai_score) }}
                  >
                    {result.ai_score}%
                  </span>
                </div>
                <div className="score-bar">
                  <div 
                    className="score-fill" 
                    style={{ 
                      width: `${result.ai_score}%`,
                      backgroundColor: getScoreColor(result.ai_score)
                    }}
                  ></div>
                </div>
                <div className="score-item">
                  <span className="score-label">Nội dung con người:</span>
                  <span className="score-value human-score">
                    {result.human_score}%
                  </span>
                </div>
                <div className="score-bar">
                  <div 
                    className="score-fill human-fill" 
                    style={{ width: `${result.human_score}%` }}
                  ></div>
                </div>
              </div>

              <div className="confidence-info">
                <p>Độ tin cậy: <strong>{result.confidence.toFixed(2)}</strong></p>
                <p>Độ dài văn bản: <strong>{result.text_length} ký tự</strong></p>
              </div>
            </div>

            <div className="recommendation">
              <h3>💡 Khuyến nghị:</h3>
              {result.ai_score > 70 ? (
                <p>Văn bản này có khả năng cao được tạo bởi AI. Bạn nên xem xét chỉnh sửa để tự nhiên hơn.</p>
              ) : result.ai_score > 30 ? (
                <p>Có dấu hiệu AI trong văn bản. Cân nhắc điều chỉnh một số phần.</p>
              ) : (
                <p>Văn bản có vẻ tự nhiên và giống con người viết.</p>
              )}
            </div>

            <div className="improvement-section">
              <h3>✨ Làm cho nội dung tự nhiên hơn</h3>
              <ul>
                <li>✅ Thêm cảm xúc cá nhân và trải nghiệm thực tế</li>
                <li>✅ Sử dụng từ ngữ tự nhiên, không quá khuôn mẫu</li>
                <li>✅ Bao gồm một số sai sót nhỏ như người thật</li>
                <li>✅ Thay đổi cấu trúc câu cho đa dạng</li>
              </ul>
              
              <div className="humanize-actions">
                <button className="humanize-btn" onClick={handleMakeHuman}>
                  🎨 Làm cho giống con người
                </button>
                <button className="tips-btn" onClick={() => alert('Mẹo: Thêm câu chuyện cá nhân, dùng từ cảm thán, viết như đang kể chuyện')}>
                  💡 Xem mẹo viết
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="features-section">
          <h3>🚀 Tính năng nổi bật</h3>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h4>Phân tích nhanh</h4>
              <p>Kiểm tra chỉ trong vài giây với độ chính xác cao</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h4>Báo cáo chi tiết</h4>
              <p>Phân tích tỷ lệ AI/Human và đưa ra khuyến nghị</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🛡️</div>
              <h4>Bảo mật</h4>
              <p>Dữ liệu của bạn không được lưu trữ sau khi phân tích</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📁</div>
              <h4>Đa định dạng</h4>
              <p>Hỗ trợ nhiều loại file: TXT, PDF, DOCX</p>
            </div>
          </div>
        </div>
      </div>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-info">
            <h3>Nhóm của phụ huynh</h3>
            <p>Phát triển bởi các thành viên: Phúc, Duyên, Thư, Hoàng</p>
          </div>
          <div className="footer-links">
            <a href="#">📝 Kiểm tra đạo văn</a>
            <a href="#">✍️ Biên tập Tự nhiên AI</a>
            <a href="#">🔍 Máy dò AI</a>
            <a href="#">🛠️ Công cụ AI</a>
            <a href="#">💰 Giá cả</a>
          </div>
          <div className="footer-contact">
            <p>📧 contact@nhomcuaphuhuynh.com</p>
            <p>© 2024 AI Content Detector. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;