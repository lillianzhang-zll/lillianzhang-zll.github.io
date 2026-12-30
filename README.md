# 张玲玲 Lillian Zhang｜整合营销作品集 2027

这是从 `【作品集】张玲玲_2027.pdf` 整理的纯静态网页版，可直接部署到 GitHub Pages。

## 发布方法

1. 新建一个 GitHub 仓库，例如 `portfolio-2027`。
2. 把这个文件夹里的全部内容上传到仓库根目录，确保 `index.html` 在根目录，而不是再多套一层文件夹。
3. 打开仓库的 `Settings` → `Pages`。
4. 在 `Build and deployment` 中选择 `Deploy from a branch`，分支选 `main`，目录选 `/(root)`，然后保存。
5. 等 GitHub Pages 生成网址后即可访问。

## 文件说明

- `index.html`：网站入口。
- `styles.css`：页面样式与移动端适配。
- `app.js`：翻页、滑动、全屏、目录总览与链接同步。
- `assets/slides/`：13 张 2560 × 1440 的高清页面图。
- `assets/thumbs/`：目录总览用缩略图。
- `assets/portfolio.pdf`：供访客下载的 PDF 原件副本。
- `assets/favicon.svg`：浏览器标签页图标。
- `.nojekyll`：告诉 GitHub Pages 按纯静态文件原样发布。

## 使用方式

- 左右方向键、PageUp / PageDown：翻页。
- `Home` / `End`：跳到第一页 / 最后一页。
- `G`：打开目录总览；`Esc`：关闭总览。
- `F`：进入或退出全屏。
- 手机和平板：左右滑动翻页，点击底部按钮翻页。

页面没有构建步骤，也不依赖外部字体、CDN 或第三方脚本。
