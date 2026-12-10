# 项目规则

作者郭金瑞，学号 24001011125。姓氏拼音 guo，姓名全拼 guojinrui。

- 所有自定义 HTML/CSS 布局 ID 和 class 使用 guo_ 前缀，例如 guo_main、guo_nav、guo_footer。动态创建的元素遵守同一规则。
- 自定义 JavaScript 函数、变量采用 guo 开头的有意义名称。自建数据库表名将使用 guo_ 前缀。
- 网页、样式、脚本的文件头注释包含完整姓名、学号、日期。共用样式表使用 guojinrui.css。
- 首页使用 index.html；源码目录和文件使用英文名称。相对路径加载本地图片、CSS、JS、图标，字体使用系统字体或本地字体文件。
- 前台采用原生 HTML、CSS、JavaScript。使用视口设置和 Flex/Grid 布局，详情页通过 URL 的 id 加载对应数据。
- 参考截图保存在 docs/reference/，只能用于对照与报告。标题、标签、按钮、导航均用网页元素实现。网页代码不加载参考截图。
- 完成一个可验证的功能后再提交 Git，使用 docs、feat、fix 等有意义的前缀。
