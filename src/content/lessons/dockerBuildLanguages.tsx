import { Callout } from '../../components/ui/Callout'
import { CodeBlock } from '../../components/ui/CodeBlock'
import { DeepDive, DeepDiveSection } from '../../components/ui/DeepDive'
import { Ltr } from '../../components/ui/Ltr'

const goDockerfile = `FROM golang:1.22 AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/app ./cmd/app

FROM gcr.io/distroless/static-debian12
COPY --from=build /out/app /app
USER nonroot:nonroot
ENTRYPOINT ["/app"]`

const javaDockerfile = `FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /src
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /src/target/app.jar app.jar
USER 10001
ENTRYPOINT ["java", "-jar", "app.jar"]`

const pythonDockerfile = `FROM python:3.12-slim AS build
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt
COPY . .

FROM python:3.12-slim
WORKDIR /app
COPY --from=build /install /usr/local
COPY --from=build /app /app
RUN useradd -r -u 10001 app
USER app
CMD ["python", "main.py"]`

const nodeDockerfile = `FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
USER node
CMD ["node", "dist/server.js"]`

const dotnetDockerfile = `FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY *.csproj ./
RUN dotnet restore
COPY . .
RUN dotnet publish -c Release -o /out

FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /out .
USER app
ENTRYPOINT ["dotnet", "ShopApi.dll"]`

export function DockerBuildLanguagesContent() {
  return (
    <>
      <p className="text-base font-medium leading-8 text-slate-800 dark:text-slate-200">
        اصول یکی است، اما جزئیات هر اکوسیستم فرق دارد: فایل مانیفست وابستگی،
        دستور نصب، مسیر خروجی build و runtime مناسب. در این درس الگوهای عملی
        Dockerfile برای Go، Java، Python، Node.js و .NET را می‌بینیم.
      </p>

      <h2>Go</h2>
      <p>
        Go با باینری استاتیک بهترین حالت را دارد: مرحلهٔ build سنگین است و مرحلهٔ
        اجرا می‌تواند <Ltr>distroless</Ltr> یا حتی <Ltr>scratch</Ltr> باشد.
      </p>
      <CodeBlock code={goDockerfile} language="docker" filename="Dockerfile" />

      <h2>Java</h2>
      <p>
        در Java معمولاً Maven یا Gradle وابستگی‌ها را دانلود می‌کند. با کپی کردن
        فایل build قبل از سورس، لایهٔ دانلود وابستگی‌ها کش می‌شود. مرحلهٔ اجرا
        فقط JRE لازم دارد، نه JDK.
      </p>
      <CodeBlock code={javaDockerfile} language="docker" filename="Dockerfile" />

      <h2>Python</h2>
      <p>
        در Python نصب وابستگی‌ها را در یک مسیر جدا انجام می‌دهیم و بعد فقط همان
        مسیر را به مرحلهٔ اجرا می‌بریم. این کار ابزار build و کش pip را از ایمیج
        نهایی دور نگه می‌دارد.
      </p>
      <CodeBlock code={pythonDockerfile} language="docker" filename="Dockerfile" />

      <h2>Node.js</h2>
      <p>
        الگوی Node همان ترتیب کش است: اول مانیفست و نصب، بعد کد و build. در
        runtime فقط خروجی build و وابستگی‌های production لازم است.
      </p>
      <CodeBlock code={nodeDockerfile} language="docker" filename="Dockerfile" />

      <h2>.NET</h2>
      <p>
        در .NET فایل <Ltr>csproj</Ltr> را اول کپی می‌کنیم و <Ltr>restore</Ltr>{' '}
        می‌زنیم، بعد سورس را. مرحلهٔ اجرا از ایمیج ASP.NET استفاده می‌کند که
        runtime دارد اما SDK ندارد.
      </p>
      <CodeBlock code={dotnetDockerfile} language="docker" filename="Dockerfile" />

      <h2>الگوی مشترک</h2>
      <table>
        <thead>
          <tr>
            <th>زبان</th>
            <th>مانیفست کش</th>
            <th>مرحلهٔ اجرا</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Go</td>
            <td><Ltr>go.mod</Ltr>، <Ltr>go.sum</Ltr></td>
            <td><Ltr>distroless</Ltr> یا <Ltr>scratch</Ltr></td>
          </tr>
          <tr>
            <td>Java</td>
            <td><Ltr>pom.xml</Ltr> یا <Ltr>build.gradle</Ltr></td>
            <td>JRE</td>
          </tr>
          <tr>
            <td>Python</td>
            <td><Ltr>requirements.txt</Ltr></td>
            <td><Ltr>slim</Ltr></td>
          </tr>
          <tr>
            <td>Node.js</td>
            <td><Ltr>package.json</Ltr>، <Ltr>package-lock.json</Ltr></td>
            <td><Ltr>alpine</Ltr> یا <Ltr>slim</Ltr></td>
          </tr>
          <tr>
            <td>.NET</td>
            <td><Ltr>*.csproj</Ltr></td>
            <td>ASP.NET runtime</td>
          </tr>
        </tbody>
      </table>

      <Callout variant="tip" title="ترتیب کش را از اکوسیستم نگیرید">
        در همهٔ زبان‌ها قاعده یکی است: فایل مانیفست وابستگی را اول کپی کنید، نصب
        را اجرا کنید و بعد سورس را بیاورید. این تنها تغییری است که بیشترین اثر
        را روی زمان build دارد.
      </Callout>

      <DeepDive title="کش وابستگی در هر اکوسیستم">
        <DeepDiveSection title="Go modules">
          <p>
            <Ltr>go mod download</Ltr> ماژول‌ها را در کش می‌ریزد. اگر{' '}
            <Ltr>go.sum</Ltr> تغییر نکند، این لایه از کش می‌آید. در BuildKit
            می‌توانید از <Ltr>cache mount</Ltr> هم استفاده کنید تا کش بین
            buildها بماند.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="Maven و Gradle">
          <p>
            Maven مخزن محلی <Ltr>~/.m2</Ltr> دارد و Gradle پوشهٔ{' '}
            <Ltr>~/.gradle</Ltr>. این پوشه‌ها را می‌توان با{' '}
            <Ltr>cache mount</Ltr> بین buildها حفظ کرد و از دانلود مجدد جلوگیری
            کرد.
          </p>
        </DeepDiveSection>
        <DeepDiveSection title="pip و npm">
          <p>
            pip با <Ltr>--no-cache-dir</Ltr> حجم لایه را کم می‌کند، اما برای کش
            بین buildها از <Ltr>cache mount</Ltr> استفاده کنید. npm هم پوشهٔ{' '}
            <Ltr>~/.npm</Ltr> را کش می‌کند و <Ltr>npm ci</Ltr> نصب قابل
            بازتولید می‌دهد.
          </p>
        </DeepDiveSection>
      </DeepDive>

      <h2>اشتباهات رایج</h2>
      <ul>
        <li>
          <strong>کپی کل سورس قبل از نصب وابستگی:</strong> کش با هر تغییر می‌شکند.
        </li>
        <li>
          <strong>نگه‌داشتن SDK در مرحلهٔ اجرا:</strong> ایمیج بزرگ و پرخطر.
        </li>
        <li>
          <strong>استفاده از <Ltr>npm install</Ltr> به‌جای <Ltr>npm ci</Ltr>:</strong>{' '}
          نتیجهٔ غیرقابل بازتولید.
        </li>
        <li>
          <strong>فراموش کردن کاربر غیر root:</strong> اجرای برنامه با root.
        </li>
      </ul>

      <h2>جمع‌بندی</h2>
      <p>
        برای هر زبان، مرحلهٔ build را سنگین و مرحلهٔ اجرا را سبک نگه دارید و
        مانیفست وابستگی را قبل از سورس کپی کنید. در درس بعد قابلیت‌های{' '}
        <Ltr>BuildKit</Ltr> را می‌بینیم که همین کش و امنیت را بهتر می‌کنند.
      </p>
    </>
  )
}
